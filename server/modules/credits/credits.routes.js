const express = require('express');
const { ROLES, protect, authorize, branchScope } = require('../../middleware/auth');
const credits = require('./credits.controller');

const router = express.Router();

router.get('/credits', protect, authorize(...ROLES.managers), branchScope, credits.listCredits);

module.exports = router;
