const Joi = require('joi');
const { validate, schemas } = require('../middleware/validator');

const registerSchema = Joi.object({
  body: Joi.object({
    email: schemas.email,
    password: schemas.password,
    firstName: Joi.string().required().trim().min(1).max(50),
    lastName: Joi.string().required().trim().min(1).max(50),
    phone: Joi.string().optional(),
    role: Joi.string().valid('customer', 'restaurant', 'delivery_partner').default('customer')
  }).required(),
  query: Joi.object({}).optional(),
  params: Joi.object({}).optional()
});

const loginSchema = Joi.object({
  body: Joi.object({
    email: schemas.email,
    password: Joi.string().required()
  }).required(),
  query: Joi.object({}).optional(),
  params: Joi.object({}).optional()
});

const refreshSchema = Joi.object({
  body: Joi.object({
    refreshToken: Joi.string().required(),
    refresh_token: Joi.string().optional()
  }).required(),
  query: Joi.object({}).optional(),
  params: Joi.object({}).optional()
});

const forgotPasswordSchema = Joi.object({
  body: Joi.object({
    email: schemas.email
  }).required(),
  query: Joi.object({}).optional(),
  params: Joi.object({}).optional()
});

const resetPasswordSchema = Joi.object({
  body: Joi.object({
    token: Joi.string().required(),
    newPassword: schemas.password
  }).required(),
  query: Joi.object({}).optional(),
  params: Joi.object({}).optional()
});

const otpSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().optional(),
    phone: Joi.string().optional(),
    channel: Joi.string().valid('email', 'sms').optional()
  }).required().min(1),
  query: Joi.object({}).optional(),
  params: Joi.object({}).optional()
});

const verifyOtpSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().optional(),
    phone: Joi.string().optional(),
    otp: Joi.string().required().length(6),
    channel: Joi.string().valid('email', 'sms').optional()
  }).required(),
  query: Joi.object({}).optional(),
  params: Joi.object({}).optional()
});

module.exports = {
  validateRegister: validate(registerSchema),
  validateLogin: validate(loginSchema),
  validateRefresh: validate(refreshSchema),
  validateForgotPassword: validate(forgotPasswordSchema),
  validateResetPassword: validate(resetPasswordSchema),
  validateSendOtp: validate(otpSchema),
  validateVerifyOtp: validate(verifyOtpSchema)
};
