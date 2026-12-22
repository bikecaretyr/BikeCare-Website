const Vendor = require('./vendor.model');
const { audit } = require('../../shared/audit');
const { contextOf } = require('../../shared/context');
const { asyncHandler, AppError } = require('../../shared/errors');
const { ownBranch, scopedBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { assertVendorVisible } = require('./vendors.service');

// ── Vendor CRUD ──────────────────────────────────────────
exports.getVendors = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  const branch = scopedBranch(req.user, req.query.branch);

  if (branch) {
    filter.$or = [{ branches: branch }, { branches: { $size: 0 } }];
  }

  const vendors = await Vendor.find(filter).populate('branches', 'name code').sort({ name: 1 });
  res.json({ success: true, count: vendors.length, vendors });
});

exports.getVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id).populate('branches', 'name code');
  if (!vendor) throw new AppError('Vendor not found.', 404);
  assertVendorVisible(req.user, vendor);
  res.json({ success: true, vendor });
});

exports.createVendor = asyncHandler(async (req, res) => {
  const own = ownBranch(req.user);
  const vendor = await Vendor.create({ ...req.body, ...(own && { branches: [own] }), createdBy: actorId(req.user) });
  await audit(contextOf(req), { action: 'CREATE_VENDOR', targetModel: 'Vendor', targetId: vendor._id });
  res.status(201).json({ success: true, message: 'Vendor created.', vendor });
});

exports.updateVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) throw new AppError('Vendor not found.', 404);
  // Restricted users may edit only vendors exclusive to their branch, and cannot reassign them
  const own = ownBranch(req.user);
  if (own && !(vendor.branches.length === 1 && String(vendor.branches[0]) === String(own)))
    throw new AppError('Only an admin can edit a vendor shared with other branches.', 403);

  const allowed = ['name', 'phone', 'paymentDueDays', 'vehicleModels', 'isActive', ...(own ? [] : ['branches'])];
  allowed.forEach((f) => {
    if (req.body[f] !== undefined) vendor[f] = req.body[f];
  });
  await vendor.save();
  await audit(contextOf(req), { action: 'UPDATE_VENDOR', targetModel: 'Vendor', targetId: vendor._id });
  res.json({ success: true, message: 'Vendor updated.', vendor });
});

exports.deleteVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) throw new AppError('Vendor not found.', 404);
  vendor.isActive = false;
  await vendor.save();
  await audit(contextOf(req), { action: 'DELETE_VENDOR', targetModel: 'Vendor', targetId: vendor._id });
  res.json({ success: true, message: 'Vendor deactivated.' });
});
