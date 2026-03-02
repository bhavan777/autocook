const { AppError } = require('./AppError');
const ERROR_CODES = require('./errorCodes');
const { USER_MESSAGES } = require('../config/messages');

// Format error response
function formatErrorResponse(error) {
  const response = {
    success: false,
    error: error.message,
    code: error.code || ERROR_CODES.INTERNAL_ERROR.code
  };

  // Include details if available (for machine busy, dish cancel errors, etc.)
  if (error.details) {
    response.data = error.details;
  }

  return response;
}

// Global error handler middleware
function globalErrorHandler(err, req, res, next) {
  // Log error for debugging
  console.error('Error:', err);

  // Handle operational errors (expected errors)
  if (err instanceof AppError) {
    return res.status(err.status).json(formatErrorResponse(err));
  }

  // Handle unexpected errors
  const status = err.status || err.statusCode || ERROR_CODES.INTERNAL_ERROR.status;
  const message = status === ERROR_CODES.INTERNAL_ERROR.status ? USER_MESSAGES.INTERNAL_SERVER_ERROR : err.message;

  return res.status(status).json({
    success: false,
    error: message,
    code: ERROR_CODES.INTERNAL_ERROR.code
  });
}

// Async handler wrapper to catch async errors
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// 404 handler for unknown endpoints
function notFoundHandler(req, res, next) {
  const error = new AppError('ENDPOINT_NOT_FOUND', USER_MESSAGES.ENDPOINT_NOT_FOUND);
  res.status(ERROR_CODES.ENDPOINT_NOT_FOUND.status).json(formatErrorResponse(error));
}

module.exports = {
  globalErrorHandler,
  asyncHandler,
  notFoundHandler,
  formatErrorResponse
};
