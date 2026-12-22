const express = require('express');
const { ROLES, protect, authorize, superAdminOnly } = require('../../middleware/auth');
const users = require('./users.controller');

const router = express.Router();

const admins = [protect, authorize(...ROLES.admins)];
const superAdmin = [protect, superAdminOnly];

router.get('/users', protect, authorize(...ROLES.managers), users.getEmployees);
router.post('/users', admins, users.createEmployee);
router.get('/users/:id', admins, users.getEmployee);
router.patch('/users/:id', admins, users.updateEmployee);
router.patch('/users/:id/activate', admins, users.activateEmployee);
router.patch('/users/:id/deactivate', admins, users.deactivateEmployee);
router.delete('/users/:id', admins, users.deleteEmployee);
router.post('/users/:id/reset-password', admins, users.adminResetPassword);

router.get('/superadmin/users', superAdmin, users.getEmployees);
router.post('/superadmin/users', superAdmin, users.createEmployee);
router.patch('/superadmin/users/:id', superAdmin, users.updateEmployee);

module.exports = router;
