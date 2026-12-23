const express = require('express');
const { ROLES, protect, authorize } = require('../../middleware/auth');
const reports = require('./reports.controller');

const router = express.Router();

const managers = [protect, authorize(...ROLES.managers)];

router.get('/reports/dashboard', managers, reports.getDashboard);
router.get('/reports/revenue', managers, reports.getRevenueReport);
router.get('/reports/inventory', managers, reports.getInventoryReport);

module.exports = router;
