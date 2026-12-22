// What approving each type of request does. Runs inside the review's transaction.
const JobCard = require('../jobs/job.model');
const Part = require('../inventory/part.model');
const { rememberShelf } = require('../shelves/shelves.service');
const { AppError } = require('../../shared/errors');
const { pick } = require('../../shared/pick');
const { heldSpares, moveStock } = require('../../shared/stock');

// Spares and status are left out of job edits, as they must move stock
const JOB_FIELDS = [
  'actualDelivery',
  'expectedDelivery',
  'mechanic',
  'engineOil',
  'workDone',
  'labourCharge',
  'waterWash',
  'discount',
  'paymentMode',
];
const PART_FIELDS = ['partNumber', 'partName', 'brand', 'shelf', 'minStock'];

const assertPartNumberFree = async (partNumber, branch, ignoreId) => {
  const number = String(partNumber).toUpperCase().trim();
  if (await Part.exists({ partNumber: number, branch, _id: { $ne: ignoreId } }))
    throw new AppError(`Part number ${number} already exists in this branch.`, 409);
};

const findPart = async (id) => {
  const part = await Part.findById(id);
  if (!part) throw new AppError('Part not found.', 404);
  return part;
};

// Documents are saved (not findByIdAndUpdate) so totals and stock are recalculated
const editJob = async ({ targetId, requestedData }, userId) => {
  const job = await JobCard.findById(targetId);
  if (!job) throw new AppError('Job card not found.', 404);
  job.set(pick(requestedData, JOB_FIELDS));
  job.lastModifiedBy = userId;
  await job.save();
};

const deleteJob = async ({ targetId }, userId) => {
  const job = await JobCard.findById(targetId);
  if (!job) return;
  await moveStock(heldSpares(job), [], userId);
  await job.deleteOne();
};

const addPart = async ({ branch, requestedBy, requestedData = {} }) => {
  await assertPartNumberFree(requestedData.partNumber, branch);
  const part = await Part.create({ ...pick(requestedData, PART_FIELDS), branch, createdBy: requestedBy });
  await rememberShelf(part.branch, part.shelf);
};

const editPart = async ({ targetId, requestedData = {} }, userId) => {
  const part = await findPart(targetId);
  if (requestedData.partNumber) await assertPartNumberFree(requestedData.partNumber, part.branch, part._id);
  part.set(pick(requestedData, PART_FIELDS));
  part.lastModifiedBy = userId;
  await part.save();
  if (requestedData.shelf !== undefined) await rememberShelf(part.branch, part.shelf);
};

const deletePart = async ({ targetId }, userId) => {
  const part = await findPart(targetId);
  part.isActive = false;
  part.lastModifiedBy = userId;
  await part.save();
};

// credit_collect has no action
const ACTIONS = {
  job_edit: editJob,
  job_delete: deleteJob,
  part_add: addPart,
  part_edit: editPart,
  part_delete: deletePart,
};

const applyRequest = async (request, userId) => ACTIONS[request.type]?.(request, userId);

module.exports = { applyRequest };
