const Booking = require('./booking.model');
const Branch = require('../branches/branch.model');
const { createJob } = require('../jobs/jobs.service');
const { actorId } = require('../../shared/actor');
const { audit } = require('../../shared/audit');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const email = require('../../shared/email');
const { AppError } = require('../../shared/errors');
const logger = require('../../shared/logger');
const { notifyAdmins } = require('../../shared/notify');
const { createWithRetry } = require('../../shared/numbering');
const { pageParams, searchFilter, pageOf } = require('../../shared/paginate');
const { pick } = require('../../shared/pick');
const { withTransaction } = require('../../shared/transaction');

const PUBLIC_FIELDS = [
  'customerName',
  'customerPhone',
  'customerEmail',
  'vehicleNumber',
  'vehicleBrand',
  'vehicleModel',
  'serviceRequested',
  'serviceNote',
];
const SEARCH_FIELDS = ['bookingRef', 'customerName', 'customerPhone', 'vehicleNumber'];
const UNCONVERTIBLE = ['Rejected', 'Cancelled'];
// One address only, or the form could be used to mail a list of people
const ONE_EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+$/;
const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const escapeHtml = (text = '') => text.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

// The email template inserts values as HTML, and these come from the public
const sendConfirmation = async (booking) => {
  try {
    const { subject, html } = email.emailTemplates.bookingConfirmation({
      bookingRef: booking.bookingRef,
      preferredDate: booking.preferredDate,
      customerName: escapeHtml(booking.customerName),
      vehicleNumber: escapeHtml(booking.vehicleNumber),
    });
    await email.sendEmail({ to: booking.customerEmail, subject, html });
  } catch (err) {
    logger.warn(`No confirmation email for ${booking.bookingRef}: ${err.message}`);
  }
};

const createBooking = async (ctx, input) => {
  const { customerName, customerPhone, preferredDate, branchId } = input;
  if (!customerName || !customerPhone || !preferredDate || !branchId)
    throw new AppError('Name, phone, preferred date and branch are required.', 400);
  const date = new Date(preferredDate);
  if (Number.isNaN(date.getTime())) throw new AppError('Provide a valid preferred date.', 400);
  if (input.customerEmail && !ONE_EMAIL.test(input.customerEmail))
    throw new AppError('Provide a valid email address.', 400);

  const branch = await Branch.findById(branchId);
  if (!branch?.isActive) throw new AppError('Selected branch is not available.', 400);

  const details = { ...pick(input, PUBLIC_FIELDS), branch: branch._id, preferredDate: date, ipAddress: ctx.ip };
  const booking = await createWithRetry(() => Booking.create(details), 'bookingRef');

  await notifyAdmins({
    type: 'booking_new',
    title: '📅 New Service Booking',
    message: `${booking.customerName} booked a service at ${branch.name} for ${date.toLocaleDateString('en-IN')}`,
    link: `/admin/bookings/${booking._id}`,
    relatedId: booking._id.toString(),
    relatedModel: 'Booking',
  });
  return booking;
};

const listBookings = async (ctx, query) => {
  const branch = scopedBranch(ctx.user, query.branch);
  const filter = {
    ...(branch && { branch }),
    ...(query.status && { status: query.status }),
    ...searchFilter(query.search, SEARCH_FIELDS),
  };
  const params = pageParams(query);
  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('branch', 'name code')
      .populate('serviceRequested', 'name price')
      .populate('confirmedBy', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .skip(params.skip)
      .limit(params.limit),
    Booking.countDocuments(filter),
  ]);
  return { ...pageOf(params, total, bookings), bookings };
};

const findBooking = async (user, id) => {
  const booking = await Booking.findById(id);
  if (!booking) throw new AppError('Booking not found.', 404);
  assertBranch(user, booking.branch);
  return booking;
};

const updateBooking = async (ctx, id, { status, adminNote }) => {
  const booking = await findBooking(ctx.user, id);
  // Mailed only once staff confirm, so the public form cannot be used to mail strangers
  const confirming = status === 'Confirmed' && booking.status !== 'Confirmed';
  booking.status = status || booking.status;
  booking.adminNote = adminNote || booking.adminNote;
  if (status === 'Confirmed') {
    booking.confirmedBy = actorId(ctx.user);
    booking.confirmedAt = new Date();
  }
  await booking.save();
  await audit(ctx, { action: 'UPDATE_BOOKING', targetModel: 'Booking', targetId: booking._id });
  if (confirming && booking.customerEmail) await sendConfirmation(booking);
  return booking;
};

// What the request leaves blank comes from the booking, then from the defaults
const jobInput = (booking, input) => {
  const given = Object.entries(input).filter(([, value]) => value !== undefined && value !== null && value !== '');
  return {
    vehicleNumber: booking.vehicleNumber || 'PENDING',
    brand: booking.vehicleBrand || 'Other',
    model: booking.vehicleModel,
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    complaint: booking.serviceNote,
    mechanic: 'Unassigned',
    serviceMode: 'General Service',
    serviceInDate: new Date(),
    ...Object.fromEntries(given),
    branch: booking.branch,
  };
};

// Accepting a booking confirms it, so one that nobody confirmed first is mailed then
const convertBooking = async (ctx, id, input) => {
  let unconfirmed;
  const job = await withTransaction(async () => {
    const booking = await findBooking(ctx.user, id);
    if (booking.convertedToJobCard) throw new AppError('Already converted to job card.', 409);
    if (UNCONVERTIBLE.includes(booking.status))
      throw new AppError(`A ${booking.status.toLowerCase()} booking cannot be converted.`, 400);

    const job = await createJob(ctx, jobInput(booking, input));
    unconfirmed = booking.status === 'Pending' && booking.customerEmail ? booking : null;
    booking.convertedToJobCard = job._id;
    booking.status = 'Completed';
    await booking.save();
    return job;
  });
  if (unconfirmed) await sendConfirmation(unconfirmed);
  return job;
};

module.exports = { createBooking, listBookings, updateBooking, convertBooking };
