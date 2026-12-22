const Notification = require('./notification.model');
const { asyncHandler } = require('../../shared/errors');

exports.getMyNotifications = asyncHandler(async (req, res) => {
  // Superadmin doesn't have a real user ID, so no notifications
  if (req.user.id === 'superadmin') {
    return res.json({ success: true, unreadCount: 0, notifications: [] });
  }

  const notifications = await Notification.find({ recipient: req.user.id }).sort({ createdAt: -1 }).limit(50);
  const unreadCount = await Notification.countDocuments({ recipient: req.user.id, isRead: false });
  res.json({ success: true, unreadCount, notifications });
});

exports.markRead = asyncHandler(async (req, res) => {
  // Superadmin doesn't have notifications to mark as read
  if (req.user.id === 'superadmin') {
    return res.json({ success: true, message: 'All notifications marked as read.' });
  }

  await Notification.updateMany({ recipient: req.user.id, isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All notifications marked as read.' });
});

exports.markOneRead = asyncHandler(async (req, res) => {
  // Superadmin doesn't have notifications to mark as read
  if (req.user.id === 'superadmin') {
    return res.json({ success: true });
  }

  await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user.id }, { isRead: true });
  res.json({ success: true });
});
