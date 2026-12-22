const express = require('express');
const { ROLES, protect, authorize, branchScope } = require('../../middleware/auth');
const purchases = require('./purchases.controller');

const router = express.Router();

const managers = [protect, authorize(...ROLES.managers)];

router.post('/purchases', managers, branchScope, purchases.createPurchase);
router.post('/parts/:id/purchase', managers, branchScope, purchases.recordPurchase);
router.get('/purchases', managers, branchScope, purchases.getPurchases);
router.patch('/purchases/:id/paid', managers, purchases.markPurchasePaid);

module.exports = router;
