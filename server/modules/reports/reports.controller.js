const reports = require('./reports.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.getDashboard = asyncHandler(async (req, res) => {
  res.json({ success: true, stats: await reports.getDashboard(contextOf(req), req.query) });
});

exports.getRevenueReport = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await reports.getRevenueReport(contextOf(req), req.query)) });
});

exports.getInventoryReport = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await reports.getInventoryReport(contextOf(req), req.query)) });
});
