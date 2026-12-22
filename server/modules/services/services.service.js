const Service = require('./service.model');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { pick } = require('../../shared/pick');

// isActive has the activate and deactivate calls
const FIELDS = ['name', 'description', 'price', 'priceType', 'category', 'durationMinutes', 'sortOrder'];

const found = (service) => {
  if (!service) throw new AppError('Service not found.', 404);
  return service;
};

const auditService = (ctx, action, service, severity) =>
  audit(ctx, { action, targetModel: 'Service', targetId: service._id, severity });

const listServices = (query) => {
  const filter = query.activeOnly !== 'false' ? { isActive: true } : {};
  return Service.find(filter).sort({ sortOrder: 1, name: 1 });
};

const createService = async (ctx, input) => {
  const service = await Service.create(pick(input, FIELDS));
  await auditService(ctx, 'CREATE_SERVICE', service);
  return service;
};

const updateService = async (ctx, id, input) => {
  const options = { returnDocument: 'after', runValidators: true };
  const service = found(await Service.findByIdAndUpdate(id, pick(input, FIELDS), options));
  await auditService(ctx, 'UPDATE_SERVICE', service);
  return service;
};

const setActive = async (ctx, id, isActive) => {
  const service = found(await Service.findByIdAndUpdate(id, { isActive }, { returnDocument: 'after' }));
  await auditService(ctx, isActive ? 'ACTIVATE_SERVICE' : 'DEACTIVATE_SERVICE', service);
};

const deleteService = async (ctx, id) => {
  const service = found(await Service.findByIdAndDelete(id));
  await auditService(ctx, 'DELETE_SERVICE', service, 'high');
};

module.exports = { listServices, createService, updateService, setActive, deleteService };
