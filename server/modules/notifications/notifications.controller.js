const notifications = require('./notifications.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.getMyNotifications = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await notifications.inbox(contextOf(req), 50)) });
});

exports.getSummary = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await notifications.summary(contextOf(req))) });
});

exports.markRead = asyncHandler(async (req, res) => {
  await notifications.markAllRead(contextOf(req));
  res.json({ success: true, message: 'All notifications marked as read.' });
});

exports.markOneRead = asyncHandler(async (req, res) => {
  await notifications.markRead(contextOf(req), req.params.id);
  res.json({ success: true });
});
