const rateLimit = require('express-rate-limit');
const RateLimit = require('./rate-limit.model');
const { env } = require('../config/env');
const logger = require('../shared/logger');
const { verifyAccessToken, verifySuperAdminToken } = require('../shared/jwt');

// Shared by all server instances, unlike the default in-memory store
class MongoStore {
  constructor(prefix) {
    this.prefix = prefix;
  }

  init({ windowMs }) {
    this.windowMs = windowMs;
  }

  async increment(key) {
    const now = new Date();
    const open = { $gt: ['$expiresAt', now] };
    const update = {
      $set: {
        hits: { $cond: [open, { $add: ['$hits', 1] }, 1] },
        expiresAt: { $cond: [open, '$expiresAt', new Date(now.getTime() + this.windowMs)] },
      },
    };
    try {
      const entry = await RateLimit.findOneAndUpdate({ _id: this.prefix + key }, [update], {
        upsert: true,
        returnDocument: 'after',
        updatePipeline: true,
      });
      return { totalHits: entry.hits, resetTime: entry.expiresAt };
    } catch (err) {
      logger.error(`Rate limit store failed: ${err.message}`);
      throw err;
    }
  }

  // Called after the response is sent, where a rejection would be unhandled
  async decrement(key) {
    try {
      await RateLimit.updateOne({ _id: this.prefix + key, hits: { $gt: 0 } }, { $inc: { hits: -1 } });
    } catch (err) {
      logger.error(`Rate limit store failed: ${err.message}`);
    }
  }

  async resetKey(key) {
    try {
      await RateLimit.deleteOne({ _id: this.prefix + key });
    } catch (err) {
      logger.error(`Rate limit store failed: ${err.message}`);
    }
  }
}

const limiter = (message, options) =>
  rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    message: (req) => ({ success: false, message, requestId: req.id }),
    ...options,
  });

const storedLimiter = (message, prefix, options) =>
  limiter(message, { store: new MongoStore(prefix), passOnStoreError: true, ...options });

const textOr = (value, fallback) => (typeof value === 'string' && value.trim().toLowerCase()) || fallback;

// Signed-in users are counted by account, so a shared office address is not one visitor.
// Only a token that verifies counts, or made-up headers would each get a fresh allowance
const payloadOf = (verify, token) => {
  try {
    return verify(token);
  } catch (err) {
    logger.debug(`Token not accepted for rate limiting: ${err.message}`);
    return null;
  }
};

const sessionKey = (req) => {
  const [scheme, token] = req.headers.authorization?.split(' ') || [];
  if (scheme !== 'Bearer' || !token) return req.ip;
  const payload = payloadOf(verifyAccessToken, token) || payloadOf(verifySuperAdminToken, token);
  return payload ? `user:${payload.id}` : req.ip;
};

const globalLimiter = limiter('Too many requests. Please try again later.', {
  windowMs: env.rateLimit.windowMs,
  limit: env.rateLimit.max,
  keyGenerator: sessionKey,
});

const publicApiLimiter = limiter('Too many requests from this IP.', { windowMs: 60 * 1000, limit: 120 });

// Tracking takes a vehicle and phone number, so guessing them is kept slow on every instance
const trackLimiter = storedLimiter('Too many searches. Please try again later.', 'track-ip:', {
  windowMs: 15 * 60 * 1000,
  limit: 60,
});

const LOGIN_MESSAGE = 'Too many login attempts. Please wait 15 minutes.';
const loginWindow = { windowMs: 15 * 60 * 1000, skipSuccessfulRequests: true };

const loginLimiter = [
  storedLimiter(LOGIN_MESSAGE, 'login-ip:', { ...loginWindow, limit: env.rateLimit.loginIpMax }),
  storedLimiter(LOGIN_MESSAGE, 'login-account:', {
    ...loginWindow,
    limit: 10,
    keyGenerator: (req) => textOr(req.body?.email || req.body?.username, req.ip),
  }),
];

const BOOKING_MESSAGE = 'Booking limit reached. Please try again in 1 hour.';
const bookingWindow = { windowMs: 60 * 60 * 1000 };

const bookingLimiter = [
  storedLimiter(BOOKING_MESSAGE, 'booking-ip:', { ...bookingWindow, limit: 30 }),
  storedLimiter(BOOKING_MESSAGE, 'booking-phone:', {
    ...bookingWindow,
    limit: 5,
    keyGenerator: (req) => textOr(req.body?.customerPhone, req.ip),
  }),
];

module.exports = { MongoStore, globalLimiter, publicApiLimiter, trackLimiter, loginLimiter, bookingLimiter };
