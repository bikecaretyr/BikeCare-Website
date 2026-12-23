const Vendor = require('./vendor.model');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { actorId } = require('../../shared/actor');
const { pick } = require('../../shared/pick');

const CREATE_FIELDS = ['name', 'phone', 'paymentDueDays', 'vehicleModels', 'branches'];
const UPDATE_FIELDS = [...CREATE_FIELDS, 'isActive'];

// Vendors serve every branch. `branches` only notes which ones a vendor usually supplies
const loadVendor = async (id) => {
  const vendor = await Vendor.findById(id);
  if (!vendor) throw new AppError('Vendor not found.', 404);
  return vendor;
};

const listVendors = () => Vendor.find({ isActive: true }).populate('branches', 'name code').sort({ name: 1 });

const getVendor = async (id) => (await loadVendor(id)).populate('branches', 'name code');

const createVendor = async (ctx, input) => {
  const vendor = await Vendor.create({ ...pick(input, CREATE_FIELDS), createdBy: actorId(ctx.user) });
  await audit(ctx, { action: 'CREATE_VENDOR', targetModel: 'Vendor', targetId: vendor._id });
  return vendor;
};

const updateVendor = async (ctx, id, input) => {
  const vendor = await loadVendor(id);
  vendor.set(pick(input, UPDATE_FIELDS));
  await vendor.save();
  await audit(ctx, { action: 'UPDATE_VENDOR', targetModel: 'Vendor', targetId: vendor._id });
  return vendor;
};

const deleteVendor = async (ctx, id) => {
  const vendor = await loadVendor(id);
  vendor.isActive = false;
  await vendor.save();
  await audit(ctx, { action: 'DELETE_VENDOR', targetModel: 'Vendor', targetId: vendor._id });
};

module.exports = {
  listVendors,
  getVendor,
  createVendor,
  updateVendor,
  deleteVendor,
};
