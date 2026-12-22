const { createHash, timingSafeEqual } = require('node:crypto');
const bcrypt = require('bcryptjs');
const User = require('../users/user.model');
const { env } = require('../../config/env');
const { signAccessToken, signRefreshToken, signSuperAdminToken, verifyRefreshToken } = require('../../shared/jwt');
const { audit } = require('../../shared/audit');
const { actorId } = require('../../shared/actor');
const { AppError } = require('../../shared/errors');
const { passwordProblem } = require('../../shared/password');

const SUPERADMIN = { id: 'superadmin', name: 'Super Admin', role: 'superadmin' };

// Before sign-in there is no ctx.user to take the actor from
const actingAs = (ctx, id, role) => ({ ...ctx, user: { id, role } });

const isText = (value) => typeof value === 'string' && value !== '';

const digest = (value) => createHash('sha256').update(value).digest();
// Only the hash is stored, so a copy of the database cannot be used to sign in
const hashToken = (token) => digest(token).toString('hex');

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

// One answer for every failure, so it says nothing about which accounts exist
const LOGIN_FAILED = 'Invalid email or password. After several failed attempts, sign-in pauses for 15 minutes.';

// Compared against when there is no account, so the reply takes as long either way
let decoy;
const comparedWithNobody = async (password) => {
  decoy ||= bcrypt.hash('no such account', env.bcryptRounds);
  await bcrypt.compare(password, await decoy);
  return false;
};

const rejectLogin = async (ctx, user, email) => {
  if (user && !user.isLocked()) await user.incLoginAttempts();
  const actor = user ? actingAs(ctx, user.id, user.role) : actingAs(ctx, 'unknown', 'employee');
  await audit(actor, { action: 'LOGIN_FAILED', meta: user ? undefined : { email }, severity: 'medium' });
  throw new AppError(LOGIN_FAILED, 401);
};

const login = async (ctx, { email, password }) => {
  if (!isText(email) || !isText(password)) throw new AppError('Email and password are required.', 400);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +refreshToken');
  const match = user ? await user.comparePassword(password) : await comparedWithNobody(password);
  if (!match || user.isLocked()) await rejectLogin(ctx, user, email);
  if (!user.isActive) throw new AppError('Account is deactivated. Contact admin.', 403);

  await user.resetLoginAttempts();
  if (match === 'escaped') user.password = password; // stored as typed from now on
  user.lastLogin = new Date();
  const refreshToken = signRefreshToken({ id: user._id });
  user.refreshToken = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });
  await audit(actingAs(ctx, user.id, user.role), { action: 'LOGIN', branch: user.branch });

  return {
    accessToken: accessTokenFor(user),
    refreshToken,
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
  if (!user || user.refreshToken !== hashToken(token)) throw endSession('Invalid refresh token.', 401);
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
  const problem = passwordProblem(newPassword);
  if (problem) throw new AppError(`New password ${problem}.`, 400);
  const user = await User.findById(ctx.user.id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password incorrect.', 400);
  user.password = newPassword;
  const refreshToken = signRefreshToken({ id: user._id });
  user.refreshToken = hashToken(refreshToken);
  await user.save();
  await audit(ctx, { action: 'PASSWORD_CHANGED', severity: 'medium' });
  return refreshToken;
};

module.exports = { login, superAdminLogin, refresh, logout, getMe, changePassword };
