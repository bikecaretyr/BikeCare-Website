const express = require('express');
const { ROLES, protect, authorize } = require('../../middleware/auth');
const { bookingLimiter } = require('../../middleware/rateLimiter');
const bookings = require('./bookings.controller');

const router = express.Router();

const staff = [protect, authorize(...ROLES.staff)];
const managers = [protect, authorize(...ROLES.managers)];

router.post('/public/bookings', bookingLimiter, bookings.createBooking);
router.get('/bookings', staff, bookings.getBookings);
router.patch('/bookings/:id', managers, bookings.updateBooking);
router.post('/bookings/:id/convert', staff, bookings.convertToJobCard);

module.exports = router;
