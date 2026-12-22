const { connectDb } = require('../config/db');
const { AppError } = require('../shared/errors');
const logger = require('../shared/logger');

const requireDb = async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (err) {
    logger.error(`Database connection failed: ${err.message} [${req.id}]`);
    next(new AppError('Service temporarily unavailable. Please try again.', 503));
  }
};

module.exports = { requireDb };
