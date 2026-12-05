import { logger } from '../logger/logger.js';
export function errorHandler(error, req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || 'Internal server error';
  let errors = error.errors || [];
  if (error.name === 'MulterError') {
    status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be 5 MB or smaller'
        : 'Only one image file can be uploaded at a time';
  }
  if (error.name === 'CastError') {
    status = 404;
    message = 'Resource not found';
  }
  if (error.name === 'ValidationError') {
    status = 422;
    message = 'Validation failed';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }
  if (error.code === 11000) {
    status = 409;
    message = 'An account with this email already exists';
  }
  if (status >= 500) {
    logger.error({ err: error, requestId: req.id }, 'Unhandled request error');
    message =
      process.env.NODE_ENV === 'production' ? 'Internal server error' : message;
  } else
    logger.warn({ status, message, requestId: req.id }, 'Request rejected');
  res.status(status).json({ success: false, message, errors });
}
