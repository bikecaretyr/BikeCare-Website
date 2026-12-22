const express = require('express');
const { ROLES, protect, authorize } = require('../../middleware/auth');
const { publicApiLimiter } = require('../../middleware/rateLimiter');
const services = require('./services.controller');

const router = express.Router();

const admins = [protect, authorize(...ROLES.admins)];

router.get('/public/services', publicApiLimiter, services.getPublicServices);
router.get('/services', admins, services.getServices);
router.post('/services', admins, services.createService);
router.patch('/services/:id', admins, services.updateService);
router.patch('/services/:id/activate', admins, services.activateService);
router.patch('/services/:id/deactivate', admins, services.deactivateService);
router.delete('/services/:id', admins, services.deleteService);

module.exports = router;
