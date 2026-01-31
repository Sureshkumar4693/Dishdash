const crypto = require('crypto');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { signAccessToken, signRefreshToken, verifyRefreshToken, blacklistToken } = require('../utils/jwt');
const { AuthenticationError, ConflictError, NotFoundError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 min

const register = async (data, device = {}) => {
  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) throw new ConflictError('Email already registered');

  if (data.phone) {
    const existingPhone = await User.findOne({ phone: data.phone });
    if (existingPhone) throw new ConflictError('Phone already registered');
  }

  const user = await User.create({
    email: data.email.toLowerCase(),
    password: data.password,
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
    role: data.role || 'customer'
  });

  if (device.deviceId || device.userAgent) {
    user.devices.push({
      deviceId: device.deviceId,
      deviceType: device.deviceType,
      userAgent: device.userAgent,
      lastLoginAt: new Date(),
      ip: device.ip
    });
    await user.save();
  }

  const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role, email: user.email });
  const refreshToken = signRefreshToken({ userId: user._id.toString() });

  await AuditLog.create({
    userId: user._id,
    action: 'register',
    resource: 'User',
    resourceId: user._id,
    ipAddress: device.ip,
    userAgent: device.userAgent
  });

  return {
    user: user.toAuthJSON(),
    accessToken,
    refreshToken,
    expiresIn: process.env.JWT_EXPIRE || '15m'
  };
};

const login = async (email, password, device = {}) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) throw new AuthenticationError('Invalid email or password');

  if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
    throw new AuthenticationError(`Account locked. Try again after ${user.accountLockedUntil.toISOString()}`);
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.accountLockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
      user.failedLoginAttempts = 0;
      await user.save();
      throw new AuthenticationError('Account locked due to too many failed attempts. Try again in 15 minutes.');
    }
    await user.save();
    throw new AuthenticationError('Invalid email or password');
  }

  user.failedLoginAttempts = 0;
  user.accountLockedUntil = undefined;
  user.lastLogin = new Date();
  if (device.deviceId || device.userAgent) {
    const existingDevice = user.devices.find(d => d.deviceId === device.deviceId);
    if (existingDevice) {
      existingDevice.lastLoginAt = new Date();
      existingDevice.userAgent = device.userAgent;
      existingDevice.ip = device.ip;
    } else {
      user.devices.push({
        deviceId: device.deviceId,
        deviceType: device.deviceType,
        userAgent: device.userAgent,
        lastLoginAt: new Date(),
        ip: device.ip
      });
    }
    await user.save();
  }
  await user.save();

  const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role, email: user.email });
  const refreshToken = signRefreshToken({ userId: user._id.toString() });

  return {
    user: user.toAuthJSON(),
    accessToken,
    refreshToken,
    expiresIn: process.env.JWT_EXPIRE || '15m'
  };
};

const refreshTokens = async (refreshToken) => {
  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.userId);
  if (!user || !user.isActive) throw new AuthenticationError('Invalid refresh token');

  const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role, email: user.email });
  const newRefreshToken = signRefreshToken({ userId: user._id.toString() });

  return {
    accessToken,
    refreshToken: newRefreshToken,
    expiresIn: process.env.JWT_EXPIRE || '15m'
  };
};

const logout = async (accessToken) => {
  await blacklistToken(accessToken);
  return { message: 'Logged out successfully' };
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return { message: 'If email exists, reset link will be sent' }; // Don't reveal

  const token = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  // TODO: Send email with reset link (e.g. /reset-password?token=...)
  logger.info('Password reset token (in dev):', token);
  return { message: 'If email exists, reset link will be sent' };
};

const resetPassword = async (token, newPassword) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() }
  });
  if (!user) throw new AuthenticationError('Invalid or expired reset token');

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  return { message: 'Password reset successful' };
};

const sendOtp = async (emailOrPhone, channel = 'email') => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  let user;
  if (channel === 'email') {
    user = await User.findOne({ email: emailOrPhone.toLowerCase() });
  } else {
    user = await User.findOne({ phone: emailOrPhone });
  }
  if (!user) return { message: 'If account exists, OTP will be sent' };

  user.otp = otp;
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  logger.info('OTP (dev):', otp);
  return { message: 'If account exists, OTP will be sent' };
};

const verifyOtp = async (emailOrPhone, otp, channel = 'email') => {
  let user;
  if (channel === 'email') {
    user = await User.findOne({ email: emailOrPhone.toLowerCase() });
  } else {
    user = await User.findOne({ phone: emailOrPhone });
  }
  if (!user) throw new NotFoundError('User');
  if (user.otp !== otp || !user.otpExpires || user.otpExpires < new Date()) {
    throw new AuthenticationError('Invalid or expired OTP');
  }
  user.otp = undefined;
  user.otpExpires = undefined;
  if (channel === 'email') user.isEmailVerified = true;
  else user.isPhoneVerified = true;
  await user.save();
  return { message: 'Verified successfully' };
};

const verifyEmail = async (token) => {
  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: new Date() }
  });
  if (!user) throw new AuthenticationError('Invalid or expired verification link');
  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();
  return { message: 'Email verified successfully' };
};

module.exports = {
  register,
  login,
  refreshTokens,
  logout,
  forgotPassword,
  resetPassword,
  sendOtp,
  verifyOtp,
  verifyEmail
};
