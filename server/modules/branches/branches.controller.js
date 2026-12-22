const Branch = require('./branch.model');
const { audit } = require('../../shared/audit');
const { contextOf } = require('../../shared/context');
const { asyncHandler, AppError } = require('../../shared/errors');
const { assertBranch } = require('../../shared/branch');

exports.getBranches = asyncHandler(async (req, res) => {
  const filter = req.query.activeOnly === 'true' ? { isActive: true } : {};
  const branches = await Branch.find(filter).sort({ name: 1 });
  res.json({ success: true, count: branches.length, branches });
});

exports.getBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findById(req.params.id);
  if (!branch) throw new AppError('Branch not found.', 404);
  res.json({ success: true, branch });
});

exports.createBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.create(req.body);
  await audit(contextOf(req), {
    action: 'CREATE_BRANCH',
    targetModel: 'Branch',
    targetId: branch._id,
    severity: 'medium',
  });
  res.status(201).json({ success: true, message: 'Branch created.', branch });
});

exports.updateBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!branch) throw new AppError('Branch not found.', 404);
  await audit(contextOf(req), { action: 'UPDATE_BRANCH', targetModel: 'Branch', targetId: branch._id });
  res.json({ success: true, message: 'Branch updated.', branch });
});

// GST details only, so managers can maintain their own branch's
exports.updateGst = asyncHandler(async (req, res) => {
  const branch = await Branch.findById(req.params.id);
  if (!branch) throw new AppError('Branch not found.', 404);
  assertBranch(req.user, branch._id);
  for (const field of ['number', 'partsHsn', 'labourSac', 'partsRate', 'labourRate']) {
    if (req.body[field] !== undefined) branch.set(`gst.${field}`, req.body[field]);
  }
  await branch.validate(['gst.number', 'gst.partsHsn', 'gst.labourSac', 'gst.partsRate', 'gst.labourRate']);
  await branch.save({ validateBeforeSave: false }); // older branches may hold other invalid fields
  await audit(contextOf(req), {
    action: 'UPDATE_GST',
    targetModel: 'Branch',
    targetId: branch._id,
    branch: branch._id,
    severity: 'medium',
  });
  res.json({ success: true, message: 'GST details saved.', branch });
});

exports.deactivateBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!branch) throw new AppError('Branch not found.', 404);
  await audit(contextOf(req), {
    action: 'DEACTIVATE_BRANCH',
    targetModel: 'Branch',
    targetId: branch._id,
    severity: 'high',
  });
  res.json({ success: true, message: 'Branch deactivated.' });
});

exports.activateBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
  if (!branch) throw new AppError('Branch not found.', 404);
  await audit(contextOf(req), {
    action: 'ACTIVATE_BRANCH',
    targetModel: 'Branch',
    targetId: branch._id,
    severity: 'medium',
  });
  res.json({ success: true, message: 'Branch activated.' });
});

exports.deleteBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findByIdAndDelete(req.params.id);
  if (!branch) throw new AppError('Branch not found.', 404);
  await audit(contextOf(req), {
    action: 'DELETE_BRANCH',
    targetModel: 'Branch',
    targetId: branch._id,
    severity: 'high',
  });
  res.json({ success: true, message: 'Branch permanently deleted.' });
});
