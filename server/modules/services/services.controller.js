const Service = require('./service.model');
const { audit } = require('../../shared/audit');
const { contextOf } = require('../../shared/context');
const { asyncHandler, AppError } = require('../../shared/errors');

exports.getServices = asyncHandler(async (req, res) => {
  const filter = req.query.activeOnly !== 'false' ? { isActive: true } : {};
  const services = await Service.find(filter).sort({ sortOrder: 1, name: 1 });
  res.json({ success: true, count: services.length, services });
});

exports.createService = asyncHandler(async (req, res) => {
  const service = await Service.create(req.body);
  await audit(contextOf(req), { action: 'CREATE_SERVICE', targetModel: 'Service', targetId: service._id });
  res.status(201).json({ success: true, message: 'Service added.', service });
});

exports.updateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!service) throw new AppError('Service not found.', 404);
  await audit(contextOf(req), { action: 'UPDATE_SERVICE', targetModel: 'Service', targetId: service._id });
  res.json({ success: true, message: 'Service updated.', service });
});

exports.deactivateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!service) throw new AppError('Service not found.', 404);
  await audit(contextOf(req), { action: 'DEACTIVATE_SERVICE', targetModel: 'Service', targetId: service._id });
  res.json({ success: true, message: 'Service deactivated.' });
});

exports.activateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
  if (!service) throw new AppError('Service not found.', 404);
  await audit(contextOf(req), { action: 'ACTIVATE_SERVICE', targetModel: 'Service', targetId: service._id });
  res.json({ success: true, message: 'Service activated.' });
});

exports.deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) throw new AppError('Service not found.', 404);
  await audit(contextOf(req), {
    action: 'DELETE_SERVICE',
    targetModel: 'Service',
    targetId: service._id,
    severity: 'high',
  });
  res.json({ success: true, message: 'Service permanently deleted.' });
});
