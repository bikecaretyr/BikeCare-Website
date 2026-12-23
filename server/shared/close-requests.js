// How a request ends without anyone reviewing it, and how the requester hears of any outcome
const ApprovalRequest = require('../modules/approvals/approval.model');
const { notify } = require('./notify');

const DELETIONS = ['job_delete', 'part_delete'];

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

// The job or part has gone: asking to delete it has been met, and anything else can no longer be done
const closeRequestsFor = async (targetId, { by, reason }) => {
  const waiting = await ApprovalRequest.find({ targetId, status: 'Pending' });
  for (const request of waiting) {
    const met = DELETIONS.includes(request.type);
    request.status = met ? 'Approved' : 'Rejected';
    request.reviewedBy = by;
    request.reviewedAt = new Date();
    request.reviewNote = met ? '' : reason;
    await request.save();
    await notifyRequester(request, request.reviewNote);
  }
};

module.exports = { notifyRequester, closeRequestsFor };
