const winston = require('winston');
const path = require('path');
const fs = require('fs');
const { env } = require('../config/env');

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) =>
    stack
      ? `[${timestamp}] ${level.toUpperCase()}: ${message}\n${stack}`
      : `[${timestamp}] ${level.toUpperCase()}: ${message}`
  )
);

const transports = [
  new winston.transports.Console({
    format: winston.format.combine(winston.format.colorize(), logFormat),
  }),
];

// Only add file transports if the logs directory exists (local dev).
// In serverless environments (e.g. Vercel at /var/task), the directory
// may not exist and cannot be created, so we skip file logging there.
const logDir = path.join(__dirname, '../../logs');
if (fs.existsSync(logDir)) {
  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5242880,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 5242880,
      maxFiles: 10,
    })
  );
}

const logger = winston.createLogger({
  level: env.isProduction ? 'info' : 'debug',
  format: logFormat,
  transports,
});

module.exports = logger;
