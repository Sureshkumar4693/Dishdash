const authService = require('../services/auth.service');

const getDeviceInfo = (req) => ({
  deviceId: req.headers['x-device-id'],
  deviceType: req.headers['x-device-type'],
  userAgent: req.headers['user-agent'],
  ip: req.ip
});

exports.register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body, getDeviceInfo(req));
    res.created(result, 'Registration successful');
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password, getDeviceInfo(req));
    res.success(result, 'Login successful');
  } catch (err) {
    next(err);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.body.refreshToken || req.body.refresh_token;
    if (!refreshToken) {
      const { ValidationError } = require('../middleware/errorHandler');
      return next(new ValidationError('Refresh token required'));
    }
    const result = await authService.refreshTokens(refreshToken);
    res.success(result, 'Token refreshed');
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    await authService.logout(req.token);
    res.success(null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const result = await authService.forgotPassword(req.body.email);
    res.success(result);
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const result = await authService.resetPassword(token, newPassword);
    res.success(result);
  } catch (err) {
    next(err);
  }
};

exports.sendOtp = async (req, res, next) => {
  try {
    const { email, phone, channel } = req.body;
    const target = email || phone;
    const ch = channel || (email ? 'email' : 'sms');
    const result = await authService.sendOtp(target, ch);
    res.success(result);
  } catch (err) {
    next(err);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, phone, otp, channel } = req.body;
    const target = email || phone;
    const ch = channel || (email ? 'email' : 'sms');
    const result = await authService.verifyOtp(target, otp, ch);
    res.success(result);
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    res.success({ user: req.user.toAuthJSON() }, 'Profile retrieved');
  } catch (err) {
    next(err);
  }
};
