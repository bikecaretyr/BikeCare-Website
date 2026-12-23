// Local and Docker entry point. Vercel uses the root index.js.
const fs = require('fs');
const path = require('path');

// Before the logger loads, which writes to files only if this folder exists
const logsDir = path.join(__dirname, '../logs');
try {
  fs.mkdirSync(logsDir, { recursive: true });
} catch (err) {
  console.warn(`Could not create logs directory at ${logsDir}: ${err.message}`);
}

const mongoose = require('mongoose');
const { env, checkEnv } = require('./config/env');
const { connectDb } = require('./config/db');
const createApp = require('./app');
const logger = require('./shared/logger');

const announce = () => {
  const url = `http://localhost:${env.port}`;
  logger.info(`🚀 BMS Server running on port ${env.port} [${env.nodeEnv}]`);
  logger.info(`📍 Public site:    ${url}`);
  logger.info(`🔧 Employee portal: ${url}/portal`);
  logger.info(`🔐 Admin panel:    ${url}/admin`);
  logger.info(`⚡ SuperAdmin:     ${url}/superadmin`);
};

const stop = (server, exitCode) => {
  server.close(async () => {
    await mongoose.disconnect();
    logger.info('HTTP server closed.');
    process.exit(exitCode);
  });
};

const start = async () => {
  checkEnv();
  await connectDb();
  const server = createApp().listen(env.port, announce);

  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => {
      logger.info(`${signal} received. Shutting down gracefully...`);
      stop(server, 0);
    });
  }
  process.on('unhandledRejection', (err) => {
    logger.error(`UNHANDLED REJECTION: ${err.stack || err}`);
    stop(server, 1);
  });
};

start().catch((err) => {
  logger.error(`Server failed to start: ${err.message}`);
  process.exit(1);
});
