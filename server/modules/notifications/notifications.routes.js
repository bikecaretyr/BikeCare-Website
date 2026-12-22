const express = require('express');
const { protect } = require('../../middleware/auth');
const notifications = require('./notifications.controller');

const router = express.Router();

router.get('/notifications', protect, notifications.getMyNotifications);
router.get('/notifications/summary', protect, notifications.getSummary);
router.patch('/notifications/read', protect, notifications.markRead);
router.patch('/notifications/:id', protect, notifications.markOneRead);

module.exports = router;
