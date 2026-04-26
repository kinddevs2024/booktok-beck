const logger = require("../config/logger");

function notFoundHandler(req, res) {
  res.status(404).json({
    message: "Route not found",
    path: req.originalUrl,
  });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const payload = {
    message: err.message || "Unexpected server error",
    details: err.details || null,
    requestId: req.requestId,
  };

  if (statusCode >= 500) {
    logger.error("Unhandled server error", {
      message: err.message,
      stack: err.stack,
      requestId: req.requestId,
      path: req.originalUrl,
      method: req.method,
    });
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
