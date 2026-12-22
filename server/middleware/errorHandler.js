const { env } = require('../config/env');
const logger = require('../shared/logger');

// 'partNumber' → 'Part number'
const label = (field) => {
  const words = field.replace(/([A-Z])/g, ' $1').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

// In a compound index the last field is the one that repeats, e.g. { branch, partNumber }
const duplicateMessage = (err) => `${label(Object.keys(err.keyValue || { value: 1 }).at(-1))} already exists.`;

// Database and token errors that are the client's doing
const CLIENT_ERRORS = {
  ValidationError: (err) => [
    400,
    Object.values(err.errors)
      .map((e) => e.message)
      .join('. '),
  ],
  CastError: (err) => [400, `Invalid ${err.path}: ${err.value}`],
  JsonWebTokenError: () => [401, 'Invalid token.'],
  TokenExpiredError: () => [401, 'Token expired.'],
};

const describe = (err) => {
  if (err.code === 11000) return [400, duplicateMessage(err)];
  if (CLIENT_ERRORS[err.name]) return CLIENT_ERRORS[err.name](err);
  const status = err.statusCode || 500;
  const hidden = status >= 500 && !err.isOperational && env.isProduction;
  return [status, hidden ? 'Something went wrong.' : err.message];
};

const errorHandler = (err, req, res, next) => {
  const [status, message] = describe(err);
  const line = `${status} ${req.method} ${req.originalUrl.split('?')[0]}: ${err.message} [${req.id}]`;
  if (status >= 500) logger.error(`${line}\n${err.stack}`);
  else logger.warn(line);

  if (res.headersSent) return next(err);
  res.status(status).json({
    success: false,
    message,
    requestId: req.id,
    ...err.details,
    ...(env.isDevelopment && { stack: err.stack }),
  });
};

module.exports = { errorHandler };
