// Employees change parts only through approval requests
const ApprovalRequest = require('../approvals/approval.model');
const { notifyApprovers } = require('../../shared/notify');

const submit = async (ctx, { title, message, ...details }) => {
  const request = await ApprovalRequest.create({
    ...details,
    requestedBy: ctx.user.id,
    branch: ctx.user.branch,
    targetModel: 'Part',
  });
  await notifyApprovers(ctx.user.branch, {
    type: 'approval_request',
    title,
    message,
    link: `/admin/approvals/${request._id}`,
    relatedId: request._id.toString(),
    relatedModel: 'ApprovalRequest',
  });
  return request;
};

const requestAdd = (ctx, fields, branch, reason) =>
  submit(ctx, {
    type: 'part_add',
    targetId: ctx.user.branch,
    requestedData: { ...fields, branch },
    reason: reason || 'New part request',
    title: '📦 New Part Request',
    message: `${ctx.user.name} wants to add part: ${fields.partNumber} — ${fields.partName}`,
  });

const requestEdit = (ctx, part, fields, reason) =>
  submit(ctx, {
    type: 'part_edit',
    targetId: part._id,
    currentData: part.toObject(),
    requestedData: fields,
    reason: reason || '',
    title: '📦 Part Edit Request',
    message: `${ctx.user.name} requested to edit part: ${part.partNumber} — ${part.partName}`,
  });

const requestDelete = (ctx, part, reason) =>
  submit(ctx, {
    type: 'part_delete',
    targetId: part._id,
    currentData: part.toObject(),
    reason: reason || '',
    title: '🗑 Part Delete Request',
    message: `${ctx.user.name} requested to delete: ${part.partNumber} — ${part.partName}`,
  });

module.exports = { requestAdd, requestEdit, requestDelete };
