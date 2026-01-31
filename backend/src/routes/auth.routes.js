const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/authenticate');
const { authLimiter } = require('../middleware/rateLimiter');
const validators = require('../validators/auth.validator');

router.post('/register', authLimiter, validators.validateRegister, authController.register);
router.post('/login', authLimiter, validators.validateLogin, authController.login);
router.post('/refresh-token', validators.validateRefresh, authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.post('/forgot-password', authLimiter, validators.validateForgotPassword, authController.forgotPassword);
router.post('/reset-password', validators.validateResetPassword, authController.resetPassword);
router.post('/send-otp', authLimiter, validators.validateSendOtp, authController.sendOtp);
router.post('/verify-otp', validators.validateVerifyOtp, authController.verifyOtp);
router.get('/me', authenticate, authController.me);

module.exports = router;
