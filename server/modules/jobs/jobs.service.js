const JobCard = require('./job.model');
const ApprovalRequest = require('../approvals/approval.model');
const { newLines, addLines, replaceLines } = require('./job-spares');
const { audit } = require('../../shared/audit');
const { notifyAdmins } = require('../../shared/notify');
const { AppError } = require('../../shared/errors');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { pick } = require('../../shared/pick');
const { heldSpares, moveStock } = require('../../shared/stock');
const { withTransaction } = require('../../shared/transaction');

const CREATE_FIELDS = [
  'vehicleNumber',
  'brand',
  'model',
  'customerName',
  'customerPhone',
  'kmReading',
  'serviceInDate',
  'expectedDelivery',
  'serviceMode',
  'mechanic',
  'complaint',
  'engineOil',
  'workDone',
  'status',
  'extraItems',
  'labourCharge',
  'waterWash',
  'discount',
  'paymentMode',
];

const UPDATE_FIELDS = [
  ...CREATE_FIELDS,
  'actualDelivery',
  'creditCollected',
  'creditCollectedAt',
  'creditCollectedMode',
];

const INVOICE_BRANCH = 'name code address phone whatsapp email gst';

const assertMayDeliver = (user, status) => {
  if (user.role === 'employee' && status === 'Delivered')
    throw new AppError('Employees may update jobs until Ready only.', 403);
};

const findJob = async (ctx, id) => {
  const job = await JobCard.findById(id);
  if (!job) throw new AppError('Job card not found.', 404);
  assertBranch(ctx.user, job.branch);
  return job;
};

const getJob = async (ctx, { id }) => {
  const job = await JobCard.findById(id).populate('branch', INVOICE_BRANCH).populate('createdBy', 'name email');
  if (!job) throw new AppError('Job card not found.', 404);
  assertBranch(ctx.user, job.branch);
  return job;
};

const createJob = async (ctx, input) => {
  const fields = pick(input, CREATE_FIELDS);
  assertMayDeliver(ctx.user, fields.status);
  const branch = scopedBranch(ctx.user, input.branch);
  if (!branch) throw new AppError('Branch is required.', 400);

  return withTransaction(async () => {
    const job = new JobCard({
      ...fields,
      branch,
      sparesUsed: await newLines(input.sparesUsed, branch),
      stockReturned: fields.status === 'Cancelled',
      createdBy: actorId(ctx.user),
    });
    await moveStock([], heldSpares(job), actorId(ctx.user));
    await job.save();
    await audit(ctx, { action: 'CREATE_JOB', targetModel: 'JobCard', targetId: job._id });
    return job;
  });
};

// Saves a job whose spares or status changed and moves stock to match
const saveWithStock = async (ctx, job, heldBefore) => {
  await job.validate();
  await moveStock(heldBefore, heldSpares(job), actorId(ctx.user));
  job.lastModifiedBy = actorId(ctx.user);
  await job.save();
};

const updateJob = (ctx, { id, changes }) =>
  withTransaction(async () => {
    const job = await findJob(ctx, id);
    assertMayDeliver(ctx.user, changes.status);
    // Old records hold lines that would no longer pass validation
    job.sparesUsed = job.sparesUsed.filter((line) => line.partId && line.vendorBatchId && line.qty > 0);
    const previousStatus = job.status;
    const heldBefore = heldSpares(job);

    job.set(pick(changes, UPDATE_FIELDS));
    if (Array.isArray(changes.sparesUsed)) job.sparesUsed = await replaceLines(job, changes.sparesUsed);
    // Cancelling returns the spares; reopening takes them again
    job.stockReturned = job.status === 'Cancelled' && (job.stockReturned || previousStatus !== 'Cancelled');

    await saveWithStock(ctx, job, heldBefore);
    await audit(ctx, { action: 'UPDATE_JOB', targetModel: 'JobCard', targetId: job._id });
    return job;
  });

const addSpares = (ctx, { id, sparesUsed }) =>
  withTransaction(async () => {
    const job = await findJob(ctx, id);
    if (['Delivered', 'Cancelled'].includes(job.status))
      throw new AppError('Cannot add parts to a completed or cancelled job.', 400);

    const additions = await newLines(sparesUsed, job.branch);
    if (!additions.length) throw new AppError('No parts specified to add.', 400);

    const heldBefore = heldSpares(job);
    job.sparesUsed = addLines(job.sparesUsed, additions);
    await saveWithStock(ctx, job, heldBefore);
    await audit(ctx, { action: 'ADD_JOB_SPARES', targetModel: 'JobCard', targetId: job._id });
    return job;
  });

const requestDeletion = async (ctx, job, reason) => {
  const request = await ApprovalRequest.create({
    type: 'job_delete',
    requestedBy: ctx.user.id,
    branch: job.branch,
    targetModel: 'JobCard',
    targetId: job._id,
    currentData: job.toObject(),
    reason: reason || '',
  });
  await notifyAdmins({
    type: 'approval_request',
    title: '🗑 Job Delete Request',
    message: `${ctx.user.name} requested to delete ${job.jobNo}`,
    link: `/admin/approvals/${request._id}`,
    relatedId: request._id.toString(),
    relatedModel: 'ApprovalRequest',
  });
};

// Employees only ask for the deletion; `pending` says which happened
const deleteJob = (ctx, { id, reason }) =>
  withTransaction(async () => {
    const job = await findJob(ctx, id);
    if (ctx.user.role === 'employee') {
      await requestDeletion(ctx, job, reason);
      return { pending: true };
    }

    await moveStock(heldSpares(job), [], actorId(ctx.user));
    await job.deleteOne();
    await audit(ctx, { action: 'DELETE_JOB', targetModel: 'JobCard', targetId: job._id, severity: 'high' });
    return { pending: false };
  });

module.exports = { INVOICE_BRANCH, findJob, getJob, createJob, updateJob, addSpares, deleteJob };
