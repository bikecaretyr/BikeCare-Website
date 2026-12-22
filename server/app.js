const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');
const xssClean = require('xss-clean');
const hpp = require('hpp');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const mongoose = require('mongoose');

const { env } = require('./config/env');
const { connectDb } = require('./config/db');
const routes = require('./routes');
const { requestId } = require('./middleware/requestId');
const { requireDb } = require('./middleware/connectDb');
const { errorHandler } = require('./middleware/errorHandler');
const { globalLimiter } = require('./middleware/rateLimiter');
const { AppError } = require('./shared/errors');
const logger = require('./shared/logger');

const CLIENT_DIST = path.join(__dirname, '../client/dist');

const securityHeaders = () =>
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        scriptSrcAttr: ["'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com', 'fonts.gstatic.com'],
        fontSrc: ["'self'", 'fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  });

const corsPolicy = () => {
  const allowed = env.clientOrigins;
  return cors({
    origin: (origin, callback) => {
      if (!origin || allowed.includes(origin)) return callback(null, true);
      callback(new AppError(`Origin ${origin} not allowed by CORS`, 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
};

const bodyParsers = () => [
  compression(),
  express.json({ limit: '10kb' }),
  express.urlencoded({ extended: true, limit: '10kb' }),
  cookieParser(env.cookieSecret),
  mongoSanitize(), // NoSQL injection
  xssClean(),
  hpp(), // HTTP parameter pollution
];

const httpLogger = () =>
  env.isDevelopment ? morgan('dev') : morgan('combined', { stream: { write: (line) => logger.info(line.trim()) } });

const noStore = (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
};

const notFound = (req, res, next) => next(new AppError(`Route ${req.originalUrl} not found.`, 404));

const health = async (req, res) => {
  try {
    await connectDb();
  } catch (err) {
    logger.error(`Health check could not connect: ${err.message} [${req.id}]`);
  }
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    region: process.env.VERCEL_REGION || 'local',
    db: connected ? 'connected' : 'disconnected',
  });
};

// Serves the built website when there is one, as under Docker
const serveClient = (app) => {
  const indexHtml = path.join(CLIENT_DIST, 'index.html');
  if (!fs.existsSync(indexHtml)) {
    app.get('/', (req, res) => res.json({ success: true, message: 'BMS API running', env: env.nodeEnv }));
    return;
  }
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res) => res.sendFile(indexHtml));
};

const createApp = () => {
  const app = express();
  app.set('trust proxy', 1);
  app.use(requestId, httpLogger());
  app.use('/api', noStore);
  app.use(securityHeaders(), corsPolicy(), bodyParsers());
  app.use('/api', globalLimiter, requireDb, routes, notFound);
  app.get('/health', health);
  serveClient(app);
  app.use(errorHandler);
  return app;
};

module.exports = createApp;
