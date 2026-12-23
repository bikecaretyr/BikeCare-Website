require('dotenv').config();
const { assertSecrets } = require('./secrets');

const DEFAULT_ORIGINS = ['https://bikecaretyr.in', 'https://www.bikecaretyr.in'];
// Trusted only while developing: on a live server, any program on a visitor's computer could use them
const LOCAL_ORIGINS = ['http://localhost:5000', 'http://localhost:5173', 'http://localhost:5174'];
const REQUIRED = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
const OPTIONAL = [
  'SUPERADMIN_USERNAME',
  'SUPERADMIN_PASSWORD',
  'SUPERADMIN_SECRET_KEY',
  'GMAIL_USER',
  'GMAIL_APP_PASSWORD',
  'EMAIL_FROM',
  'CLIENT_URL',
];

const number = (value, fallback) => parseInt(value, 10) || fallback;

const extraOrigins = () =>
  (process.env.CLIENT_URL || '')
    .split(/[\n,|]+/)
    .map((value) => value.trim())
    .filter((value) => value.startsWith('http://') || value.startsWith('https://'));

// Getters, so values set after this file is loaded (tests) are still seen
const env = {
  get port() {
    return number(process.env.PORT, 5000);
  },
  get nodeEnv() {
    return process.env.NODE_ENV;
  },
  // Anything not clearly a developer's machine is treated as live
  get isProduction() {
    return !['development', 'test'].includes(process.env.NODE_ENV);
  },
  get isDevelopment() {
    return process.env.NODE_ENV === 'development';
  },
  get mongoUri() {
    return process.env.MONGO_URI;
  },
  get clientOrigins() {
    return [...DEFAULT_ORIGINS, ...(this.isProduction ? [] : LOCAL_ORIGINS), ...extraOrigins()];
  },
  get cookieSecret() {
    return process.env.COOKIE_SECRET;
  },
  get bcryptRounds() {
    return number(process.env.BCRYPT_SALT_ROUNDS, 12);
  },
  get rateLimit() {
    return {
      windowMs: number(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
      max: number(process.env.RATE_LIMIT_MAX, 100),
      loginIpMax: number(process.env.LOGIN_RATE_LIMIT_MAX, 100),
    };
  },
  get jwt() {
    return {
      secret: process.env.JWT_SECRET,
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      refreshSecret: process.env.JWT_REFRESH_SECRET,
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
      superAdminSecret: process.env.SUPERADMIN_SECRET_KEY,
    };
  },
  get superadmin() {
    return { username: process.env.SUPERADMIN_USERNAME, password: process.env.SUPERADMIN_PASSWORD };
  },
  get email() {
    return { user: process.env.GMAIL_USER, password: process.env.GMAIL_APP_PASSWORD, from: process.env.EMAIL_FROM };
  },
};

// For the entry points only: tests build the app without a full environment
const checkEnv = () => {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  assertSecrets(process.env);
  const unset = OPTIONAL.filter((name) => !process.env[name]);
  if (unset.length) console.warn(`Environment variables not set: ${unset.join(', ')}`);
};

module.exports = { env, checkEnv };
