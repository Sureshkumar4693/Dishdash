const { v4: uuidv4 } = require('uuid');

const requestTracing = (req, res, next) => {
  // Generate correlation ID if not present
  req.correlationId = req.headers['x-correlation-id'] || uuidv4();
  
  // Set correlation ID in response header
  res.setHeader('X-Correlation-ID', req.correlationId);
  
  // Generate request ID
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  
  next();
};

module.exports = requestTracing;
