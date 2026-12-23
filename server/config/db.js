const mongoose = require('mongoose');
const { env } = require('./env');
const logger = require('../shared/logger');

const OPTIONS = { serverSelectionTimeoutMS: 5000, socketTimeoutMS: 45000, maxPoolSize: 10 };
const CONNECTED = 1;

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected. Attempting reconnect...');
});

const open = async () => {
  try {
    await mongoose.connect(env.mongoUri, OPTIONS);
    logger.info(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    globalThis.bmsConnection = null; // the next call tries again
    throw err;
  }
};

// Cached on globalThis so a warm serverless instance connects only once
const connectDb = async () => {
  if (mongoose.connection.readyState === CONNECTED) return;
  globalThis.bmsConnection ||= open();
  await globalThis.bmsConnection;
};

module.exports = { connectDb };
