const jobs = require('./jobs.service');
const billing = require('./job-billing.service');
const search = require('./job-search.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.createJobCard = asyncHandler(async (req, res) => {
  const job = await jobs.createJob(contextOf(req), req.body);
  await job.populate('branch', 'name code address phone whatsapp');
  res.status(201).json({ success: true, message: `Job card ${job.jobNo} created.`, job });
});

exports.getJobs = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await search.listJobs(contextOf(req), req.query)) });
});

exports.vehicleLookup = asyncHandler(async (req, res) => {
  const last = await search.lookupVehicle(contextOf(req), req.query);
  res.json(last ? { success: true, found: true, data: last } : { success: true, found: false });
});

exports.trackVehicle = asyncHandler(async (req, res) => {
  const found = await search.trackVehicle(req.query);
  res.json({ success: true, count: found.length, jobs: found });
});

exports.getJob = asyncHandler(async (req, res) => {
  const job = await jobs.getJob(contextOf(req), { id: req.params.id });
  res.json({ success: true, job });
});

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await jobs.updateJob(contextOf(req), { id: req.params.id, changes: req.body });
  res.json({ success: true, message: 'Job updated.', job });
});

exports.addJobSpares = asyncHandler(async (req, res) => {
  const job = await jobs.addSpares(contextOf(req), { id: req.params.id, sparesUsed: req.body.sparesUsed });
  res.json({ success: true, message: 'Parts added to job.', job });
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const { pending } = await jobs.deleteJob(contextOf(req), { id: req.params.id, reason: req.body.reason });
  if (pending) return res.status(202).json({ success: true, message: 'Delete request submitted for admin approval.' });
  res.json({ success: true, message: 'Job deleted.' });
});

exports.issueInvoice = asyncHandler(async (req, res) => {
  const job = await billing.issueInvoice(contextOf(req), { id: req.params.id });
  res.json({ success: true, job });
});

exports.addPayment = asyncHandler(async (req, res) => {
  const { amount, mode, note } = req.body;
  const job = await billing.addPayment(contextOf(req), { id: req.params.id, amount, mode, note });
  res.json({ success: true, message: 'Payment collected.', job });
});
