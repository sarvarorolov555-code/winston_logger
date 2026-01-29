const winston = require("winston");
const path = require("path");
const DailyRotateFile = require("winston-daily-rotate-file");

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

const isProd = process.env.NODE_ENV === "production";

const consoleFormat = printf(({ level, message, timestamp, requestId, ...meta }) => {
  const extra = Object.keys(meta).length ? JSON.stringify(meta) : "";
  return `[${timestamp}] ${level} ${requestId ? `[${requestId}] ` : ""}${message} ${extra}`;
});

const transports = [
  new winston.transports.Console({
    level: isProd ? "info" : "debug",
    format: combine(
      colorize(),
      timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
      errors({ stack: true }),
      consoleFormat
    ),
  }),

  new DailyRotateFile({
    filename: path.join("logs", "error-%DATE%.log"),
    datePattern: "YYYY-MM-DD",
    level: "error",
    maxSize: "10m",
    maxFiles: "14d",
    zippedArchive: true,
    format: combine(timestamp(), errors({ stack: true }), json()),
  }),

  new DailyRotateFile({
    filename: path.join("logs", "app-%DATE%.log"),
    datePattern: "YYYY-MM-DD",
    level: "info",
    maxSize: "10m",
    maxFiles: "14d",
    zippedArchive: true,
    format: combine(timestamp(), errors({ stack: true }), json()),
  }),
];

const logger = winston.createLogger({
  level: isProd ? "info" : "debug",
  defaultMeta: { service: "winston-mongo-api" },
  transports,
});

module.exports = logger;
