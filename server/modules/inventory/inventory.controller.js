const Part = require('./part.model');
const ApprovalRequest = require('../approvals/approval.model');
const { audit } = require('../../shared/audit');
const { contextOf } = require('../../shared/context');
const { notifyAdmins } = require('../../shared/notify');
const { asyncHandler, AppError } = require('../../shared/errors');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { LOW_STOCK } = require('../../shared/filters');

// ── Get Parts ────────────────────────────────────────────
exports.getParts = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  const branch = scopedBranch(req.user, req.query.branch);
  if (branch) filter.branch = branch;
  if (req.query.lowStock === 'true') Object.assign(filter, LOW_STOCK);

  // Search by partNumber OR partName
  if (req.query.search) {
    const rx = new RegExp(req.query.search, 'i');
    filter.$or = [{ partNumber: rx }, { partName: rx }];
  }

  const parts = await Part.find(filter)
    .populate('branch', 'name code')
    .populate('vendorBatches.vendorId', 'name phone')
    .sort({ partNumber: 1 }); // sort by part number

  res.json({ success: true, count: parts.length, parts });
});

// ── Get Single Part ──────────────────────────────────────
exports.getPart = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id)
    .populate('branch', 'name code')
    .populate('vendorBatches.vendorId', 'name phone paymentDueDays');
  if (!part) throw new AppError('Part not found.', 404);
  assertBranch(req.user, part.branch);
  res.json({ success: true, part });
});

// ── Create Part ──────────────────────────────────────────
exports.createPart = asyncHandler(async (req, res) => {
  const branchId = scopedBranch(req.user, req.body.branch) || req.user.branch;
  if (!branchId) throw new AppError('Branch required.', 400);
  if (!req.body.partNumber) throw new AppError('Part number is required.', 400);

  // Employee → approval
  if (req.user.role === 'employee') {
    const request = await ApprovalRequest.create({
      type: 'part_add',
      requestedBy: req.user.id,
      branch: req.user.branch,
      targetModel: 'Part',
      targetId: req.user.branch,
      requestedData: { ...req.body, branch: branchId },
      reason: req.body.reason || 'New part request',
    });
    await notifyAdmins({
      type: 'approval_request',
      title: '📦 New Part Request',
      message: `${req.user.name} wants to add part: ${req.body.partNumber} — ${req.body.partName}`,
      link: `/admin/approvals/${request._id}`,
      relatedId: request._id.toString(),
      relatedModel: 'ApprovalRequest',
    });
    return res.status(202).json({ success: true, message: 'Part request submitted for approval.' });
  }

  // Check duplicate part number in same branch
  const existing = await Part.findOne({
    partNumber: req.body.partNumber.toUpperCase().trim(),
    branch: branchId,
  });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: `Part number ${req.body.partNumber} already exists in this branch.`,
      partId: existing._id,
    });
  }

  const part = await Part.create({
    partNumber: req.body.partNumber.toUpperCase().trim(),
    partName: req.body.partName,
    brand: req.body.brand,
    branch: branchId,
    minStock: req.body.minStock,
    createdBy: actorId(req.user),
    vendorBatches: [],
    totalStock: 0,
  });

  await audit(contextOf(req), { action: 'CREATE_PART', targetModel: 'Part', targetId: part._id });
  res.status(201).json({ success: true, message: 'Part created. Use Record Purchase to add vendor stock.', part });
});

// ── Update Part metadata ─────────────────────────────────
exports.updatePart = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id);
  if (!part) throw new AppError('Part not found.', 404);
  assertBranch(req.user, part.branch);

  if (req.user.role === 'employee') {
    const request = await ApprovalRequest.create({
      type: 'part_edit',
      requestedBy: req.user.id,
      branch: req.user.branch,
      targetModel: 'Part',
      targetId: part._id,
      currentData: part.toObject(),
      requestedData: req.body,
      reason: req.body.reason || '',
    });
    await notifyAdmins({
      type: 'approval_request',
      title: '📦 Part Edit Request',
      message: `${req.user.name} requested to edit part: ${part.partNumber} — ${part.partName}`,
      link: `/admin/approvals/${request._id}`,
      relatedId: request._id.toString(),
      relatedModel: 'ApprovalRequest',
    });
    return res.status(202).json({ success: true, message: 'Edit request submitted for admin approval.' });
  }

  const allowed = ['partNumber', 'partName', 'brand', 'minStock', 'isActive'];
  allowed.forEach((f) => {
    if (req.body[f] !== undefined) part[f] = req.body[f];
  });
  if (part.partNumber) part.partNumber = part.partNumber.toUpperCase().trim();
  part.lastModifiedBy = actorId(req.user);
  await part.save();

  await audit(contextOf(req), { action: 'UPDATE_PART', targetModel: 'Part', targetId: part._id });
  res.json({ success: true, message: 'Part updated.', part });
});

// ── Deactivate batch ─────────────────────────────────────
exports.deactivateBatch = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id);
  if (!part) throw new AppError('Part not found.', 404);
  assertBranch(req.user, part.branch);
  const batch = part.vendorBatches.id(req.params.batchId);
  if (!batch) throw new AppError('Batch not found.', 404);
  batch.isActive = false;
  part.lastModifiedBy = actorId(req.user);
  await part.save();
  await audit(contextOf(req), { action: 'DEACTIVATE_BATCH', targetModel: 'Part', targetId: part._id });
  res.json({ success: true, message: 'Batch deactivated.', part });
});

// ── Delete Part (soft) ───────────────────────────────────
exports.deletePart = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id);
  if (!part) throw new AppError('Part not found.', 404);
  assertBranch(req.user, part.branch);

  if (req.user.role === 'employee') {
    const request = await ApprovalRequest.create({
      type: 'part_delete',
      requestedBy: req.user.id,
      branch: req.user.branch,
      targetModel: 'Part',
      targetId: part._id,
      currentData: part.toObject(),
      reason: req.body.reason || '',
    });
    await notifyAdmins({
      type: 'approval_request',
      title: '🗑 Part Delete Request',
      message: `${req.user.name} requested to delete: ${part.partNumber} — ${part.partName}`,
      link: `/admin/approvals/${request._id}`,
      relatedId: request._id.toString(),
      relatedModel: 'ApprovalRequest',
    });
    return res.status(202).json({ success: true, message: 'Delete request submitted for admin approval.' });
  }

  part.isActive = false;
  await part.save();
  await audit(contextOf(req), { action: 'DELETE_PART', targetModel: 'Part', targetId: part._id, severity: 'medium' });
  res.json({ success: true, message: 'Part removed from inventory.' });
});
