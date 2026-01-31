const { verifyAccessToken, isTokenBlacklisted } = require('../utils/jwt');
const User = require('../models/User');
const { AuthenticationError } = require('./errorHandler');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      throw new AuthenticationError('Access token required');
    }

    const blacklisted = await isTokenBlacklisted(token);
    if (blacklisted) {
      throw new AuthenticationError('Token has been revoked');
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId);
    if (!user) throw new AuthenticationError('User not found');
    if (!user.isActive) throw new AuthenticationError('Account is deactivated');
    if (user.deletedAt) throw new AuthenticationError('Account is deleted');

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Token expired'));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Invalid token'));
    }
    next(error);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return next();

    const blacklisted = await isTokenBlacklisted(token);
    if (blacklisted) return next();

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId);
    if (user && user.isActive && !user.deletedAt) {
      req.user = user;
      req.token = token;
    }
    next();
  } catch {
    next();
  }
};

module.exports = { authenticate, optionalAuth };
