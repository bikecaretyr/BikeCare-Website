const express = require('express');
const { ROLES, protect, authorize, branchScope } = require('../../middleware/auth');
const { bookingLimiter } = require('../../middleware/rateLimiter');
const bookings = require('./bookings.controller');

const router = express.Router();

const staff = [protect, authorize(...ROLES.staff)];

router.post('/public/bookings', bookingLimiter, bookings.createBooking);
router.get('/bookings', staff, branchScope, bookings.getBookings);
router.patch('/bookings/:id', staff, bookings.updateBooking);
router.post('/bookings/:id/convert', staff, bookings.convertToJobCard);

module.exports = router;
