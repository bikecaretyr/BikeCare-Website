const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

const ISSUER = 'bms.balajimotor.in';
const COOKIE = 'bms_refresh';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const ALGORITHM = 'HS256';

const sign = (payload, secret, expiresIn) =>
  jwt.sign(payload, secret, { expiresIn, issuer: ISSUER, algorithm: ALGORITHM });
const verify = (token, secret) => jwt.verify(token, secret, { issuer: ISSUER, algorithms: [ALGORITHM] });

const signAccessToken = (payload) => sign(payload, env.jwt.secret, env.jwt.expiresIn);
const signRefreshToken = (payload) => sign(payload, env.jwt.refreshSecret, env.jwt.refreshExpiresIn);
const signSuperAdminToken = (payload) => sign(payload, env.jwt.superAdminSecret, '4h');

const verifyAccessToken = (token) => verify(token, env.jwt.secret);
const verifyRefreshToken = (token) => verify(token, env.jwt.refreshSecret);
const verifySuperAdminToken = (token) => verify(token, env.jwt.superAdminSecret);

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
});

const setRefreshCookie = (res, token) => res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: WEEK_MS });
const clearRefreshCookie = (res) => res.clearCookie(COOKIE, cookieOptions());

module.exports = {
  signAccessToken,
  signRefreshToken,
  signSuperAdminToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifySuperAdminToken,
  setRefreshCookie,
  clearRefreshCookie,
};
