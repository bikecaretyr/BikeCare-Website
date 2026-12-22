const User = require('../users/user.model');
const {
  signAccessToken,
  signRefreshToken,
  signSuperAdminToken,
  verifyRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} = require('../../shared/jwt');
const { audit } = require('../../shared/audit');
const { contextOf } = require('../../shared/context');
const { env } = require('../../config/env');
const { asyncHandler, AppError } = require('../../shared/errors');

// Before sign-in there is no req.user to take the actor from
const actingAs = (req, id, role) => ({ ...contextOf(req), user: { id, role } });

// ── Staff Login ─────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required.', 400);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +refreshToken');
  if (!user) {
    await audit(actingAs(req, 'unknown', 'employee'), { action: 'LOGIN_FAILED', meta: { email }, severity: 'medium' });
    throw new AppError('Invalid credentials.', 401);
  }
  if (user.isLocked()) throw new AppError('Account locked due to repeated failed attempts. Try again in 2 hours.', 423);
  if (!user.isActive) throw new AppError('Account is deactivated. Contact admin.', 403);

  const match = await user.comparePassword(password);
  if (!match) {
    await user.incLoginAttempts();
    await audit(actingAs(req, user.id, user.role), { action: 'LOGIN_FAILED', severity: 'medium' });
    throw new AppError('Invalid credentials.', 401);
  }

  await user.resetLoginAttempts();
  user.lastLogin = new Date();

  const accessToken = signAccessToken({ id: user._id, role: user.role, branch: user.branch });
  const refreshToken = signRefreshToken({ id: user._id });
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setRefreshCookie(res, refreshToken);
  await audit(actingAs(req, user.id, user.role), { action: 'LOGIN', branch: user.branch });

  res.json({
    success: true,
    accessToken,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, branch: user.branch },
  });
});

// ── SuperAdmin Login ────────────────────────────────────
exports.superAdminLogin = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (username !== env.superadmin.username || password !== env.superadmin.password) {
    await audit(actingAs(req, 'unknown', 'superadmin'), { action: 'SUPERADMIN_LOGIN_FAILED', severity: 'critical' });
    throw new AppError('Invalid superadmin credentials.', 401);
  }
  const token = signSuperAdminToken({ id: 'superadmin', role: 'superadmin', name: 'Super Admin' });
  await audit(actingAs(req, 'superadmin', 'superadmin'), { action: 'SUPERADMIN_LOGIN', severity: 'high' });
  res.json({ success: true, accessToken: token, user: { id: 'superadmin', name: 'Super Admin', role: 'superadmin' } });
});

// ── Refresh Token ───────────────────────────────────────
exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.bms_refresh;
  if (!token) throw new AppError('No refresh token.', 401);
  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    clearRefreshCookie(res);
    throw new AppError('Invalid refresh token.', 401);
  }
  const accessToken = signAccessToken({ id: user._id, role: user.role, branch: user.branch });
  res.json({ success: true, accessToken });
});

// ── Logout ──────────────────────────────────────────────
exports.logout = asyncHandler(async (req, res) => {
  if (req.user?.id !== 'superadmin') {
    await User.findByIdAndUpdate(req.user.id, { refreshToken: null });
  }
  clearRefreshCookie(res);
  await audit(contextOf(req), { action: 'LOGOUT' });
  res.json({ success: true, message: 'Logged out.' });
});

// ── Get Me ──────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res) => {
  if (req.user?.role === 'superadmin')
    return res.json({ success: true, user: { id: 'superadmin', name: 'Super Admin', role: 'superadmin' } });
  const user = await User.findById(req.user.id).populate('branch', 'name code');
  res.json({ success: true, user });
});

// ── Change Password ─────────────────────────────────────
exports.changePassword = asyncHandler(async (req, res) => {
  if (req.user.role === 'superadmin')
    throw new AppError('The superadmin password is set in the server environment.', 400);
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Both fields required.', 400);
  if (newPassword.length < 8) throw new AppError('New password must be at least 8 characters.', 400);
  const user = await User.findById(req.user.id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password incorrect.', 400);
  user.password = newPassword;
  await user.save();
  await audit(contextOf(req), { action: 'PASSWORD_CHANGED', severity: 'medium' });
  res.json({ success: true, message: 'Password updated.' });
});
