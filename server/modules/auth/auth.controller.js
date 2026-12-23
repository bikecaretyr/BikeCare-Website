const auth = require('./auth.service');
const { setRefreshCookie, clearRefreshCookie } = require('../../shared/jwt');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.login = asyncHandler(async (req, res) => {
  const { accessToken, refreshToken, user } = await auth.login(contextOf(req), req.body);
  setRefreshCookie(res, refreshToken);
  res.json({ success: true, accessToken, user });
});

exports.superAdminLogin = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await auth.superAdminLogin(contextOf(req), req.body)) });
});

exports.refresh = asyncHandler(async (req, res) => {
  try {
    res.json({ success: true, accessToken: await auth.refresh(req.cookies?.bms_refresh) });
  } catch (err) {
    if (err.endsSession) clearRefreshCookie(res);
    throw err;
  }
});

exports.logout = asyncHandler(async (req, res) => {
  await auth.logout(contextOf(req));
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Logged out.' });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: await auth.getMe(contextOf(req)) });
});

exports.changePassword = asyncHandler(async (req, res) => {
  setRefreshCookie(res, await auth.changePassword(contextOf(req), req.body));
  res.json({ success: true, message: 'Password updated.' });
});
