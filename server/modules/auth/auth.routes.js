const express = require('express');
const { protect } = require('../../middleware/auth');
const { loginLimiter } = require('../../middleware/rateLimiter');
const auth = require('./auth.controller');

const router = express.Router();

router.post('/auth/login', loginLimiter, auth.login);
router.post('/auth/superadmin', loginLimiter, auth.superAdminLogin);
router.post('/auth/refresh', auth.refresh);
router.post('/auth/logout', protect, auth.logout);
router.get('/auth/me', protect, auth.getMe);
router.patch('/auth/password', protect, auth.changePassword);

module.exports = router;
