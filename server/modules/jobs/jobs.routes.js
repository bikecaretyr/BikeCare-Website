const express = require('express');
const { ROLES, protect, authorize, branchScope } = require('../../middleware/auth');
const { publicApiLimiter } = require('../../middleware/rateLimiter');
const jobs = require('./jobs.controller');

const router = express.Router();

const staff = [protect, authorize(...ROLES.staff), branchScope];
const managers = [protect, authorize(...ROLES.managers), branchScope];

router.get('/public/track', publicApiLimiter, jobs.trackVehicle);
router.post('/jobs', staff, jobs.createJobCard);
router.get('/jobs', staff, jobs.getJobs);
// Must stay above /jobs/:id, which would otherwise capture it
router.get('/jobs/vehicle-lookup', protect, authorize(...ROLES.staff), jobs.vehicleLookup);
router.get('/jobs/:id', staff, jobs.getJob);
router.patch('/jobs/:id', staff, jobs.updateJob);
router.post('/jobs/:id/spares', staff, jobs.addJobSpares);
router.post('/jobs/:id/invoice', managers, jobs.issueInvoice);
router.post('/jobs/:id/payment', staff, jobs.addPayment);
router.delete('/jobs/:id', staff, jobs.deleteJob);

module.exports = router;
