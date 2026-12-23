// What approving each type of request does. Runs inside the review's transaction.
const JobCard = require('../jobs/job.model');
const Part = require('../inventory/part.model');
const { assertNumberFree, retirePart } = require('../inventory/inventory.service');
const { removeJob } = require('../jobs/jobs.service');
const { rememberShelf } = require('../shelves/shelves.service');
const { AppError } = require('../../shared/errors');
const { pick } = require('../../shared/pick');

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
  if (job) await removeJob(job, userId);
};

const addPart = async ({ branch, requestedBy, requestedData = {} }) => {
  await assertNumberFree(requestedData.partNumber, branch);
  const part = await Part.create({ ...pick(requestedData, PART_FIELDS), branch, createdBy: requestedBy });
  await rememberShelf(part.branch, part.shelf);
};

const editPart = async ({ targetId, requestedData = {} }, userId) => {
  const part = await findPart(targetId);
  if (requestedData.partNumber) await assertNumberFree(requestedData.partNumber, part.branch, part._id);
  part.set(pick(requestedData, PART_FIELDS));
  part.lastModifiedBy = userId;
  await part.save();
  if (requestedData.shelf !== undefined) await rememberShelf(part.branch, part.shelf);
};

const deletePart = async ({ targetId }, userId) => retirePart(await findPart(targetId), userId);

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
