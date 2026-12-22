const express = require('express');
const { ROLES, protect, authorize } = require('../../middleware/auth');
const vendors = require('./vendors.controller');

const router = express.Router();

const managers = [protect, authorize(...ROLES.managers)];

router.get('/vendors', protect, authorize(...ROLES.staff), vendors.getVendors);
router.post('/vendors', managers, vendors.createVendor);
router.get('/vendors/:id', managers, vendors.getVendor);
router.patch('/vendors/:id', managers, vendors.updateVendor);
router.delete('/vendors/:id', protect, authorize(...ROLES.admins), vendors.deleteVendor);

module.exports = router;
