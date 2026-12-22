const ApprovalRequest = require('./approval.model');
const JobCard = require('../jobs/job.model');
const Part = require('../inventory/part.model');
const { notify } = require('../../shared/notify');
const { audit } = require('../../shared/audit');
const { contextOf } = require('../../shared/context');
const { asyncHandler, AppError } = require('../../shared/errors');
const { assertBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { heldSpares, moveStock } = require('../../shared/stock');
const { pick } = require('../../shared/pick');

const assertPartNumberFree = async (partNumber, branch, ignoreId) => {
  const number = String(partNumber).toUpperCase().trim();
  if (await Part.exists({ partNumber: number, branch, _id: { $ne: ignoreId } }))
    throw new AppError(`Part number ${number} already exists in this branch.`, 409);
};

const PART_FIELDS = ['partNumber', 'partName', 'brand', 'minStock'];

// Documents are saved (not findByIdAndUpdate) so totals and stock are recalculated.
// Spares and status are left out of job edits, as they must move stock.
const applyRequest = async (request, userId) => {
  const { type, targetId, branch, requestedData: data } = request;

  if (type === 'job_edit' || type === 'job_delete') {
    const job = await JobCard.findById(targetId);
    if (type === 'job_delete') {
      if (!job) return;
      await moveStock(heldSpares(job), [], userId);
      return job.deleteOne();
    }
    if (!job) throw new AppError('Job card not found.', 404);
    job.set(
      pick(data, [
        'actualDelivery',
        'expectedDelivery',
        'mechanic',
        'engineOil',
        'workDone',
        'labourCharge',
        'waterWash',
        'discount',
        'paymentMode',
      ])
    );
    job.lastModifiedBy = userId;
    return job.save();
  }

  if (type === 'part_add') {
    await assertPartNumberFree(data.partNumber, branch);
    return Part.create({ ...pick(data, PART_FIELDS), branch, createdBy: request.requestedBy._id });
  }

  if (type === 'part_edit' || type === 'part_delete') {
    const part = await Part.findById(targetId);
    if (!part) throw new AppError('Part not found.', 404);
    if (type === 'part_delete') part.isActive = false;
    else {
      if (data.partNumber) await assertPartNumberFree(data.partNumber, part.branch, part._id);
      part.set(pick(data, PART_FIELDS));
    }
    part.lastModifiedBy = userId;
    return part.save();
  }
};

exports.getRequests = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  else filter.status = 'Pending'; // default to pending
  if (req.branchFilter) filter.branch = req.branchFilter;

  const requests = await ApprovalRequest.find(filter)
    .populate('requestedBy', 'name email role')
    .populate('branch', 'name code')
    .populate('reviewedBy', 'name')
    .sort({ createdAt: -1 });

  // Mark all as seen by admin
  await ApprovalRequest.updateMany({ _id: { $in: requests.map((r) => r._id) }, adminSeen: false }, { adminSeen: true });

  res.json({ success: true, count: requests.length, requests });
});

exports.getRequest = asyncHandler(async (req, res) => {
  const request = await ApprovalRequest.findById(req.params.id)
    .populate('requestedBy', 'name email role branch')
    .populate('branch', 'name code')
    .populate('reviewedBy', 'name');
  if (!request) throw new AppError('Request not found.', 404);
  assertBranch(req.user, request.branch);
  res.json({ success: true, request });
});

exports.getPendingCount = asyncHandler(async (req, res) => {
  const filter = { status: 'Pending', adminSeen: false };
  if (req.branchFilter) filter.branch = req.branchFilter;
  const count = await ApprovalRequest.countDocuments(filter);
  res.json({ success: true, count });
});

exports.reviewRequest = asyncHandler(async (req, res) => {
  const { action, note } = req.body; // action: 'approve' | 'reject'
  if (!['approve', 'reject'].includes(action)) throw new AppError('Action must be approve or reject.', 400);

  const request = await ApprovalRequest.findById(req.params.id).populate('requestedBy', 'name _id');
  if (!request) throw new AppError('Request not found.', 404);
  assertBranch(req.user, request.branch);
  if (request.status !== 'Pending') throw new AppError('Request already reviewed.', 409);

  // Apply first: if this throws, the request stays Pending
  if (action === 'approve') await applyRequest(request, actorId(req.user));

  request.status = action === 'approve' ? 'Approved' : 'Rejected';
  request.reviewedBy = actorId(req.user);
  request.reviewedAt = new Date();
  request.reviewNote = note || '';
  await request.save();

  // Notify the employee
  await notify({
    recipient: request.requestedBy._id,
    type: action === 'approve' ? 'approval_approved' : 'approval_rejected',
    title: action === 'approve' ? '✅ Request Approved' : '❌ Request Rejected',
    message:
      action === 'approve'
        ? `Your ${request.type.replace('_', ' ')} request was approved.`
        : `Your ${request.type.replace('_', ' ')} request was rejected. ${note ? 'Reason: ' + note : ''}`,
    relatedId: request._id.toString(),
    relatedModel: 'ApprovalRequest',
  });

  await audit(contextOf(req), {
    action: `${action.toUpperCase()}_REQUEST`,
    targetModel: 'ApprovalRequest',
    targetId: request._id,
    meta: { type: request.type },
    severity: 'medium',
  });
  res.json({ success: true, message: `Request ${action}d successfully.` });
});

// Employee: fetch only their own requests
exports.getMyRequests = asyncHandler(async (req, res) => {
  if (req.user.role === 'superadmin') return res.json({ success: true, count: 0, requests: [] });
  const filter = { requestedBy: req.user.id };
  if (req.query.status) filter.status = req.query.status;
  const requests = await ApprovalRequest.find(filter)
    .populate('branch', 'name code')
    .populate('reviewedBy', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: requests.length, requests });
});
