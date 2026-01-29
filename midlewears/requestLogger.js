const { v4: uuidv4 } = require("uuid");
const logger = require("../config/logger");

function requestLogger(req, res, next) {
  const requestId = uuidv4();
  req.requestId = requestId;

  const start = Date.now();

  res.on("finish", () => {
    logger.info("HTTP Request", {
      requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - start,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });
  });

  next();
}

module.exports = requestLogger;
