const Vendor = require('./vendor.model');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { ownBranch, scopedBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { pick } = require('../../shared/pick');

const CREATE_FIELDS = ['name', 'phone', 'paymentDueDays', 'vehicleModels', 'branches'];
const UPDATE_FIELDS = [...CREATE_FIELDS, 'isActive'];

// Vendors with no branches are shared; otherwise the branch must be listed
const servesBranch = (vendor, branch) =>
  !vendor.branches?.length || vendor.branches.some((b) => String(b._id || b) === String(branch));

const assertVendorVisible = (user, vendor) => {
  const own = ownBranch(user);
  if (own && !servesBranch(vendor, own)) throw new AppError('Access denied.', 403);
};

const loadVendor = async (id) => {
  const vendor = await Vendor.findById(id);
  if (!vendor) throw new AppError('Vendor not found.', 404);
  return vendor;
};

const listVendors = (ctx, query) => {
  const filter = { isActive: true };
  const branch = scopedBranch(ctx.user, query.branch);
  if (branch) filter.$or = [{ branches: branch }, { branches: { $size: 0 } }];
  return Vendor.find(filter).populate('branches', 'name code').sort({ name: 1 });
};

const getVendor = async (ctx, id) => {
  const vendor = await loadVendor(id);
  assertVendorVisible(ctx.user, vendor);
  return vendor.populate('branches', 'name code');
};

const createVendor = async (ctx, input) => {
  const own = ownBranch(ctx.user);
  const vendor = await Vendor.create({
    ...pick(input, CREATE_FIELDS),
    ...(own && { branches: [own] }),
    createdBy: actorId(ctx.user),
  });
  await audit(ctx, { action: 'CREATE_VENDOR', targetModel: 'Vendor', targetId: vendor._id });
  return vendor;
};

// Restricted users may edit only vendors exclusive to their branch, and cannot reassign them
const updateVendor = async (ctx, id, input) => {
  const vendor = await loadVendor(id);
  const own = ownBranch(ctx.user);
  if (own && !(vendor.branches.length === 1 && String(vendor.branches[0]) === String(own)))
    throw new AppError('Only an admin can edit a vendor shared with other branches.', 403);

  const fields = own ? UPDATE_FIELDS.filter((field) => field !== 'branches') : UPDATE_FIELDS;
  vendor.set(pick(input, fields));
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
  servesBranch,
  assertVendorVisible,
  listVendors,
  getVendor,
  createVendor,
  updateVendor,
  deleteVendor,
};
