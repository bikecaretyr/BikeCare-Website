const Notification = require('../modules/notifications/notification.model');
const User = require('../modules/users/user.model');
const { afterCommit } = require('./transaction');
const logger = require('./logger');

const notify = (notification) =>
  afterCommit(async () => {
    try {
      await Notification.create(notification);
    } catch (err) {
      logger.error(`Notification creation failed: ${err.message}`);
    }
  });

const sendTo = (filter, notification) =>
  afterCommit(async () => {
    try {
      const users = await User.find({ ...filter, isActive: true }).select('_id');
      await Notification.insertMany(users.map((user) => ({ ...notification, recipient: user._id })));
    } catch (err) {
      logger.error(`Notifying failed: ${err.message}`);
    }
  });

const notifyAdmins = (notification) => sendTo({ role: 'admin' }, notification);

// Everyone who can decide a request from that branch
const notifyApprovers = (branch, notification) =>
  sendTo({ $or: [{ role: 'admin' }, { role: 'manager', branch }] }, notification);

module.exports = { notify, notifyAdmins, notifyApprovers };
