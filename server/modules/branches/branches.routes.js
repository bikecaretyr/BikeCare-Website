const express = require('express');
const { ROLES, protect, authorize } = require('../../middleware/auth');
const { publicApiLimiter } = require('../../middleware/rateLimiter');
const branches = require('./branches.controller');

const router = express.Router();

const admins = [protect, authorize(...ROLES.admins)];

router.get('/public/branches', publicApiLimiter, branches.getPublicBranches);
router.get('/branches', protect, branches.getBranches);
router.post('/branches', admins, branches.createBranch);
router.get('/branches/:id', protect, branches.getBranch);
router.patch('/branches/:id', admins, branches.updateBranch);
router.patch('/branches/:id/gst', protect, authorize(...ROLES.managers), branches.updateGst);
router.patch('/branches/:id/activate', admins, branches.activateBranch);
router.patch('/branches/:id/deactivate', admins, branches.deactivateBranch);
router.delete('/branches/:id', admins, branches.deleteBranch);

module.exports = router;
