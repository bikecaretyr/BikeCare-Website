const ApprovalRequest = require('./approval.model');
const { applyRequest } = require('./approvals.apply');
const { actorId } = require('../../shared/actor');
const { audit } = require('../../shared/audit');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { AppError } = require('../../shared/errors');
const { notify } = require('../../shared/notify');
const { withTransaction } = require('../../shared/transaction');

const NEWEST_FIRST = { createdAt: -1, _id: -1 };
const OUTCOMES = { approve: 'Approved', reject: 'Rejected' };

const inScope = (user, requested, filter) => {
  const branch = scopedBranch(user, requested);
  return branch ? { ...filter, branch } : filter;
};

// Listing requests marks them as seen. `status=All` lists every status.
const listRequests = async (ctx, { status = 'Pending', branch }) => {
  const requests = await ApprovalRequest.find(inScope(ctx.user, branch, status === 'All' ? {} : { status }))
    .populate('requestedBy', 'name email role')
    .populate('branch', 'name code')
    .populate('reviewedBy', 'name')
    .sort(NEWEST_FIRST);
  await ApprovalRequest.updateMany({ _id: { $in: requests.map((r) => r._id) }, adminSeen: false }, { adminSeen: true });
  return requests;
};

const listOwnRequests = async (ctx, { status }) => {
  // The superadmin has no database record, so has made no requests
  if (!actorId(ctx.user)) return [];
  return ApprovalRequest.find({ requestedBy: ctx.user.id, ...(status && { status }) })
    .populate('branch', 'name code')
    .populate('reviewedBy', 'name')
    .sort(NEWEST_FIRST);
};

const getRequest = async (ctx, id) => {
  const request = await ApprovalRequest.findById(id)
    .populate('requestedBy', 'name email role branch')
    .populate('branch', 'name code')
    .populate('reviewedBy', 'name');
  if (!request) throw new AppError('Request not found.', 404);
  assertBranch(ctx.user, request.branch);
  return request;
};

const countUnseen = (ctx, { branch }) =>
  ApprovalRequest.countDocuments(inScope(ctx.user, branch, { status: 'Pending', adminSeen: false }));

const notifyRequester = (request, note) => {
  const approved = request.status === 'Approved';
  const subject = `Your ${request.type.replace('_', ' ')} request was ${request.status.toLowerCase()}.`;
  return notify({
    recipient: request.requestedBy,
    type: approved ? 'approval_approved' : 'approval_rejected',
    title: approved ? '✅ Request Approved' : '❌ Request Rejected',
    message: approved ? subject : `${subject} ${note ? 'Reason: ' + note : ''}`,
    relatedId: request._id.toString(),
    relatedModel: 'ApprovalRequest',
  });
};

const reviewRequest = async (ctx, id, { action, note }) => {
  if (!Object.hasOwn(OUTCOMES, action)) throw new AppError('Action must be approve or reject.', 400);

  await withTransaction(async () => {
    const request = await ApprovalRequest.findById(id);
    if (!request) throw new AppError('Request not found.', 404);
    assertBranch(ctx.user, request.branch);
    if (request.status !== 'Pending') throw new AppError('Request already reviewed.', 409);

    // Closed first, so that a simultaneous review conflicts before anything is applied
    request.status = OUTCOMES[action];
    request.reviewedBy = actorId(ctx.user);
    request.reviewedAt = new Date();
    request.reviewNote = note || '';
    await request.save();
    if (action === 'approve') await applyRequest(request, actorId(ctx.user));

    await notifyRequester(request, note);
    await audit(ctx, {
      action: `${action.toUpperCase()}_REQUEST`,
      targetModel: 'ApprovalRequest',
      targetId: request._id,
      meta: { type: request.type },
      severity: 'medium',
    });
  });
  return OUTCOMES[action];
};

module.exports = { listRequests, listOwnRequests, getRequest, countUnseen, reviewRequest };
