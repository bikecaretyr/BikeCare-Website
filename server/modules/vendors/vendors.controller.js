const service = require('./vendors.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.getVendors = asyncHandler(async (req, res) => {
  const vendors = await service.listVendors(contextOf(req), req.query);
  res.json({ success: true, count: vendors.length, vendors });
});

exports.getVendor = asyncHandler(async (req, res) => {
  res.json({ success: true, vendor: await service.getVendor(contextOf(req), req.params.id) });
});

exports.createVendor = asyncHandler(async (req, res) => {
  const vendor = await service.createVendor(contextOf(req), req.body);
  res.status(201).json({ success: true, message: 'Vendor created.', vendor });
});

exports.updateVendor = asyncHandler(async (req, res) => {
  const vendor = await service.updateVendor(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'Vendor updated.', vendor });
});

exports.deleteVendor = asyncHandler(async (req, res) => {
  await service.deleteVendor(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Vendor deactivated.' });
});
