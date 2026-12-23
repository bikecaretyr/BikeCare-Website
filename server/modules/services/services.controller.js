const services = require('./services.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.getServices = asyncHandler(async (req, res) => {
  const list = await services.listServices(req.query);
  res.json({ success: true, count: list.length, services: list });
});

// Visitors see active services only, whatever the address says
exports.getPublicServices = asyncHandler(async (req, res) => {
  const list = await services.listServices({});
  res.json({ success: true, count: list.length, services: list });
});

exports.createService = asyncHandler(async (req, res) => {
  const service = await services.createService(contextOf(req), req.body);
  res.status(201).json({ success: true, message: 'Service added.', service });
});

exports.updateService = asyncHandler(async (req, res) => {
  const service = await services.updateService(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'Service updated.', service });
});

exports.deactivateService = asyncHandler(async (req, res) => {
  await services.setActive(contextOf(req), req.params.id, false);
  res.json({ success: true, message: 'Service deactivated.' });
});

exports.activateService = asyncHandler(async (req, res) => {
  await services.setActive(contextOf(req), req.params.id, true);
  res.json({ success: true, message: 'Service activated.' });
});

exports.deleteService = asyncHandler(async (req, res) => {
  await services.deleteService(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Service permanently deleted.' });
});
