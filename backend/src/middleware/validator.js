const Joi = require('joi');
const { ValidationError } = require('./errorHandler');

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(
      {
        body: req.body,
        query: req.query,
        params: req.params
      },
      {
        abortEarly: false,
        stripUnknown: true
      }
    );

    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return next(new ValidationError('Validation failed', details));
    }

    // Replace request data with validated and sanitized data
    req.body = value.body || req.body;
    req.query = value.query || req.query;
    req.params = value.params || req.params;

    next();
  };
};

// Common validation schemas
const schemas = {
  mongoId: Joi.string().hex().length(24).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
    .messages({
      'string.min': 'Password must be at least 6 characters long'
    }),
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
  pagination: {
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sort: Joi.string().default('-createdAt'),
    order: Joi.string().valid('asc', 'desc').default('desc')
  }
};

module.exports = {
  validate,
  schemas
};
