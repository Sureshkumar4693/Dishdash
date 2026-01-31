const { StatusCodes } = require('http-status-codes');

const sendResponse = (req, res, next) => {
  res.success = (data, message = 'Success', statusCode = StatusCodes.OK) => {
    res.status(statusCode).json({
      success: true,
      data,
      message,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: req.correlationId || req.id
      }
    });
  };

  res.created = (data, message = 'Resource created successfully') => {
    res.success(data, message, StatusCodes.CREATED);
  };

  res.paginated = (data, pagination, message = 'Success') => {
    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        pages: Math.ceil(pagination.total / pagination.limit),
        hasNext: pagination.page < Math.ceil(pagination.total / pagination.limit),
        hasPrev: pagination.page > 1
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: req.correlationId || req.id
      }
    });
  };

  next();
};

module.exports = sendResponse;
