const Notification = require('./notification.model');
const Booking = require('../bookings/booking.model');
const ApprovalRequest = require('../approvals/approval.model');
const { scopedBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');

// The superadmin has no database record, so nothing is addressed to it
const inbox = async (ctx, limit) => {
  const recipient = actorId(ctx.user);
  if (!recipient) return { unreadCount: 0, notifications: [] };
  const [unreadCount, notifications] = await Promise.all([
    Notification.countDocuments({ recipient, isRead: false }),
    Notification.find({ recipient }).sort({ createdAt: -1, _id: -1 }).limit(limit),
  ]);
  return { unreadCount, notifications };
};

const pendingCounts = async (ctx, requestedBranch) => {
  const branch = scopedBranch(ctx.user, requestedBranch);
  const inScope = branch ? { branch } : {};
  const [pendingApprovals, pendingBookings] = await Promise.all([
    ctx.user.role === 'employee'
      ? 0
      : ApprovalRequest.countDocuments({ ...inScope, status: 'Pending', adminSeen: false }),
    Booking.countDocuments({ ...inScope, status: 'Pending' }),
  ]);
  return { pendingApprovals, pendingBookings };
};

const summary = async (ctx) => {
  const [mail, pending] = await Promise.all([inbox(ctx, 20), pendingCounts(ctx)]);
  return { ...mail, ...pending };
};

const markAllRead = async (ctx) => {
  const recipient = actorId(ctx.user);
  if (recipient) await Notification.updateMany({ recipient, isRead: false }, { isRead: true });
};

const markRead = async (ctx, id) => {
  const recipient = actorId(ctx.user);
  if (recipient) await Notification.findOneAndUpdate({ _id: id, recipient }, { isRead: true });
};

module.exports = { inbox, pendingCounts, summary, markAllRead, markRead };
