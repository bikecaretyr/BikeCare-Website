const express = require('express');
const { ROLES, protect, authorize, branchScope } = require('../../middleware/auth');
const sales = require('./sales.controller');

const router = express.Router();

const staff = [protect, authorize(...ROLES.staff), branchScope];
const managers = [protect, authorize(...ROLES.managers), branchScope];

router.post('/sales', staff, sales.createSale);
router.get('/sales', staff, sales.listSales);
router.get('/sales/:id', staff, sales.getSale);
router.post('/sales/:id/payments', staff, sales.addPayment);
router.post('/sales/:id/returns', managers, sales.returnItems);

module.exports = router;
