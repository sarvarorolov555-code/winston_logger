const logger = require("../config/logger");

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  logger.error("Unhandled Error", {
    requestId: req.requestId,
    message: err.message,
    stack: err.stack,
    route: req.originalUrl,
    method: req.method,
  });

  res.status(statusCode).json({
    success: false,
    message: err.isOperational ? err.message : "Internal Server Error",
    requestId: req.requestId,
  });
}

module.exports = errorHandler;
