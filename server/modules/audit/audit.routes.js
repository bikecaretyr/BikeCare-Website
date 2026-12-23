const express = require('express');
const { protect, superAdminOnly } = require('../../middleware/auth');
const audit = require('./audit.controller');

const router = express.Router();

router.get('/superadmin/audit', protect, superAdminOnly, audit.getAuditLogs);

module.exports = router;
