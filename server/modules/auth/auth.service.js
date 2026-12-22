const { createHash, timingSafeEqual } = require('node:crypto');
const User = require('../users/user.model');
const { env } = require('../../config/env');
const { signAccessToken, signRefreshToken, signSuperAdminToken, verifyRefreshToken } = require('../../shared/jwt');
const { audit } = require('../../shared/audit');
const { actorId } = require('../../shared/actor');
const { AppError } = require('../../shared/errors');

const SUPERADMIN = { id: 'superadmin', name: 'Super Admin', role: 'superadmin' };

// Before sign-in there is no ctx.user to take the actor from
const actingAs = (ctx, id, role) => ({ ...ctx, user: { id, role } });

const isText = (value) => typeof value === 'string' && value !== '';

const digest = (value) => createHash('sha256').update(value).digest();

// Hashes have equal lengths, so the comparison time says nothing about the secret
const matches = (given, expected) => isText(given) && timingSafeEqual(digest(given), digest(expected));

const isSuperAdminLogin = ({ username, password }) => {
  const expected = env.superadmin;
  if (!expected.username || !expected.password || !env.jwt.superAdminSecret) return false;
  const usernameMatches = matches(username, expected.username);
  return matches(password, expected.password) && usernameMatches;
};

const endSession = (message, status) => Object.assign(new AppError(message, status), { endsSession: true });

const accessTokenFor = (user) => signAccessToken({ id: user._id, role: user.role, branch: user.branch });

const login = async (ctx, { email, password }) => {
  if (!isText(email) || !isText(password)) throw new AppError('Email and password are required.', 400);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +refreshToken');
  if (!user) {
    await audit(actingAs(ctx, 'unknown', 'employee'), { action: 'LOGIN_FAILED', meta: { email }, severity: 'medium' });
    throw new AppError('Invalid credentials.', 401);
  }
  if (user.isLocked()) throw new AppError('Account locked due to repeated failed attempts. Try again in 2 hours.', 423);
  if (!user.isActive) throw new AppError('Account is deactivated. Contact admin.', 403);

  if (!(await user.comparePassword(password))) {
    await user.incLoginAttempts();
    await audit(actingAs(ctx, user.id, user.role), { action: 'LOGIN_FAILED', severity: 'medium' });
    throw new AppError('Invalid credentials.', 401);
  }

  await user.resetLoginAttempts();
  user.lastLogin = new Date();
  user.refreshToken = signRefreshToken({ id: user._id });
  await user.save({ validateBeforeSave: false });
  await audit(actingAs(ctx, user.id, user.role), { action: 'LOGIN', branch: user.branch });

  return {
    accessToken: accessTokenFor(user),
    refreshToken: user.refreshToken,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, branch: user.branch },
  };
};

const superAdminLogin = async (ctx, input) => {
  if (!isSuperAdminLogin(input)) {
    await audit(actingAs(ctx, 'unknown', 'superadmin'), { action: 'SUPERADMIN_LOGIN_FAILED', severity: 'critical' });
    throw new AppError('Invalid superadmin credentials.', 401);
  }
  const accessToken = signSuperAdminToken(SUPERADMIN);
  await audit(actingAs(ctx, SUPERADMIN.id, SUPERADMIN.role), { action: 'SUPERADMIN_LOGIN', severity: 'high' });
  return { accessToken, user: SUPERADMIN };
};

const refresh = async (token) => {
  if (!token) throw new AppError('No refresh token.', 401);
  const { id } = verifyRefreshToken(token);
  const user = await User.findById(id).select('+refreshToken');
  if (!user || user.refreshToken !== token) throw endSession('Invalid refresh token.', 401);
  if (!user.isActive) throw endSession('Account is deactivated.', 403);
  return accessTokenFor(user);
};

const logout = async (ctx) => {
  const id = actorId(ctx.user);
  if (id) await User.findByIdAndUpdate(id, { refreshToken: null });
  await audit(ctx, { action: 'LOGOUT' });
};

const getMe = async (ctx) => {
  if (!actorId(ctx.user)) return SUPERADMIN;
  return User.findById(ctx.user.id).populate('branch', 'name code');
};

// Returns a new refresh token: this device stays signed in, all others are signed out
const changePassword = async (ctx, { currentPassword, newPassword }) => {
  if (!actorId(ctx.user)) throw new AppError('The superadmin password is set in the server environment.', 400);
  if (!isText(currentPassword) || !isText(newPassword)) throw new AppError('Both fields required.', 400);
  if (newPassword.length < 8) throw new AppError('New password must be at least 8 characters.', 400);
  const user = await User.findById(ctx.user.id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password incorrect.', 400);
  user.password = newPassword;
  user.refreshToken = signRefreshToken({ id: user._id });
  await user.save();
  await audit(ctx, { action: 'PASSWORD_CHANGED', severity: 'medium' });
  return user.refreshToken;
};

module.exports = { login, superAdminLogin, refresh, logout, getMe, changePassword };
