const bookings = require('./bookings.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.createBooking = asyncHandler(async (req, res) => {
  const { bookingRef } = await bookings.createBooking(contextOf(req), req.body);
  res.status(201).json({
    success: true,
    message: 'Booking submitted successfully! We will contact you to confirm.',
    bookingRef,
  });
});

exports.getBookings = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await bookings.listBookings(contextOf(req), req.query)) });
});

exports.updateBooking = asyncHandler(async (req, res) => {
  const booking = await bookings.updateBooking(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'Booking updated.', booking });
});

exports.convertToJobCard = asyncHandler(async (req, res) => {
  const job = await bookings.convertBooking(contextOf(req), req.params.id, req.body);
  res.status(201).json({ success: true, message: 'Booking converted to job card.', job });
});
