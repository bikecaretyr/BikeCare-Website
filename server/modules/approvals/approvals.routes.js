const express = require('express');
const { ROLES, protect, authorize, branchScope } = require('../../middleware/auth');
const approvals = require('./approvals.controller');

const router = express.Router();

const managers = [protect, authorize(...ROLES.managers)];

router.get('/approvals/my', protect, authorize(...ROLES.staff), approvals.getMyRequests);
router.get('/approvals', managers, branchScope, approvals.getRequests);
router.get('/approvals/count', managers, branchScope, approvals.getPendingCount);
router.get('/approvals/:id', managers, approvals.getRequest);
router.post('/approvals/:id/review', managers, approvals.reviewRequest);

module.exports = router;
