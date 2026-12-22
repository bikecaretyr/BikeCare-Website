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

const notifyAdmins = (notification) =>
  afterCommit(async () => {
    try {
      const admins = await User.find({ role: { $in: ['admin', 'branch_admin'] }, isActive: true }).select('_id');
      await Notification.insertMany(admins.map((admin) => ({ ...notification, recipient: admin._id })));
    } catch (err) {
      logger.error(`notifyAdmins failed: ${err.message}`);
    }
  });

module.exports = { notify, notifyAdmins };
