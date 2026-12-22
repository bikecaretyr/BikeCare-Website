const JobCard = require('./job.model');
const { AppError } = require('../../shared/errors');
const { ownBranch, scopedBranch } = require('../../shared/branch');
const { pageParams, searchFilter, pageOf } = require('../../shared/paginate');

const SEARCH_FIELDS = ['jobNo', 'vehicleNumber', 'customerName', 'customerPhone', 'mechanic'];

// Query parameter to job field, for exact matches
const EXACT_FILTERS = {
  status: 'status',
  payment: 'paymentMode',
  paymentStatus: 'paymentStatus',
  brand: 'brand',
  phone: 'customerPhone',
};

// A query value may arrive as an object or array; only text is usable
const text = (value) => (typeof value === 'string' ? value.trim() : '');

const serviceDates = (from, to) => ({
  ...(from && { $gte: new Date(from) }),
  ...(to && { $lte: new Date(`${to}T23:59:59`) }),
});

const listFilter = (user, query) => {
  const filter = {
    $and: [
      searchFilter(query.search, SEARCH_FIELDS),
      searchFilter(query.mechanic, ['mechanic']),
      searchFilter(query.vehicle, ['vehicleNumber']),
    ],
  };
  const branch = scopedBranch(user, text(query.branch));
  if (branch) filter.branch = branch;
  for (const [param, field] of Object.entries(EXACT_FILTERS)) {
    if (text(query[param])) filter[field] = text(query[param]);
  }
  const dates = serviceDates(text(query.dateFrom), text(query.dateTo));
  if (Object.keys(dates).length) filter.serviceInDate = dates;
  return filter;
};

const listJobs = async (ctx, query) => {
  const filter = listFilter(ctx.user, query);
  const params = pageParams(query);
  const [jobs, total] = await Promise.all([
    JobCard.find(filter)
      .populate('branch', 'name code address phone whatsapp')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .skip(params.skip)
      .limit(params.limit),
    JobCard.countDocuments(filter),
  ]);
  return { ...pageOf(params, total, jobs), jobs };
};

// The latest visit of a returning customer's vehicle, or null
const lookupVehicle = async (ctx, query) => {
  const vehicle = text(query.vehicle);
  if (!vehicle) throw new AppError('Vehicle number required.', 400);

  const filter = { vehicleNumber: vehicle.toUpperCase() };
  const branch = ownBranch(ctx.user);
  if (branch) filter.branch = branch;

  return JobCard.findOne(filter)
    .sort({ createdAt: -1 })
    .select('vehicleNumber brand model customerName customerPhone mechanic');
};

const TRACK_FIELDS =
  'jobNo vehicleNumber brand model status serviceInDate expectedDelivery actualDelivery serviceMode mechanic branch';
const TRACK_LIMIT = 10;

// Staff may have typed spaces or +91
const lastTenDigits = (phone) => text(phone).replace(/\D/g, '').slice(-10);

// Public: no signed-in user. Both values must match, and a wrong phone gets the same
// answer as an unknown vehicle, so neither can be used to find out the other
const trackVehicle = async (query) => {
  const vehicle = text(query.vehicle);
  const phone = lastTenDigits(query.phone);
  if (!vehicle || !phone) throw new AppError('Enter both the vehicle number and the phone number.', 400);

  const visits = await JobCard.find({ vehicleNumber: vehicle.toUpperCase() })
    .populate('branch', 'name')
    .select(`${TRACK_FIELDS} customerPhone`)
    .sort({ createdAt: -1 })
    .lean();
  const jobs = visits
    .filter((job) => lastTenDigits(job.customerPhone) === phone)
    .slice(0, TRACK_LIMIT)
    .map(({ customerPhone: _, ...job }) => job);

  if (!jobs.length) throw new AppError('No service records found.', 404);
  return jobs;
};

module.exports = { listJobs, lookupVehicle, trackVehicle };
