const Part = require('./part.model');
const requests = require('./part-requests');
const { rememberShelf } = require('../shelves/shelves.service');
const { closeRequestsFor } = require('../../shared/close-requests');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { LOW_STOCK } = require('../../shared/filters');
const { pageParams, searchFilter, pageOf } = require('../../shared/paginate');
const { pick } = require('../../shared/pick');
const { withTransaction } = require('../../shared/transaction');

const CREATE_FIELDS = ['partNumber', 'partName', 'brand', 'shelf', 'minStock'];
const UPDATE_FIELDS = [...CREATE_FIELDS, 'isActive'];

const normaliseNumber = (partNumber) =>
  String(partNumber ?? '')
    .toUpperCase()
    .trim();

const assertNumberFree = async (partNumber, branch, ignoreId) => {
  const number = normaliseNumber(partNumber);
  const existing = await Part.findOne({ partNumber: number, branch, _id: { $ne: ignoreId } });
  if (existing)
    throw new AppError(`Part number ${number} already exists in this branch.`, 409, { partId: existing._id });
};

const loadPart = async (user, id) => {
  const part = await Part.findById(id);
  if (!part) throw new AppError('Part not found.', 404);
  assertBranch(user, part.branch);
  return part;
};

const listFilter = (user, query) => {
  const filter = {
    isActive: true,
    $and: [
      searchFilter(query.search, ['partNumber', 'partName', 'brand', 'shelf']),
      query.lowStock === 'true' ? LOW_STOCK : {},
      query.inStock === 'true' ? { totalStock: { $gt: 0 } } : {},
    ],
  };
  const branch = scopedBranch(user, query.branch);
  if (branch) filter.branch = branch;
  return filter;
};

const listParts = async (ctx, query) => {
  const paging = pageParams(query);
  const filter = listFilter(ctx.user, query);
  const [parts, total] = await Promise.all([
    Part.find(filter)
      .populate('branch', 'name code')
      .populate('vendorBatches.vendorId', 'name phone')
      .sort({ partNumber: 1, _id: 1 })
      .skip(paging.skip)
      .limit(paging.limit),
    Part.countDocuments(filter),
  ]);
  return { ...pageOf(paging, total, parts), parts };
};

const getPart = async (ctx, id) => {
  const part = await loadPart(ctx.user, id);
  return part.populate([
    { path: 'branch', select: 'name code' },
    { path: 'vendorBatches.vendorId', select: 'name phone paymentDueDays' },
  ]);
};

// Employees get `{ request }`, everyone else `{ part }`
const createPart = async (ctx, input) => {
  const branch = scopedBranch(ctx.user, input.branch) || ctx.user.branch;
  if (!branch) throw new AppError('Branch required.', 400);
  const partNumber = normaliseNumber(input.partNumber);
  if (!partNumber) throw new AppError('Part number is required.', 400);

  const fields = pick(input, CREATE_FIELDS);
  if (ctx.user.role === 'employee') return { request: await requests.requestAdd(ctx, fields, branch, input.reason) };

  return withTransaction(async () => {
    await assertNumberFree(input.partNumber, branch);
    const part = await new Part({ ...fields, partNumber, branch, createdBy: actorId(ctx.user) }).save();
    await rememberShelf(part.branch, part.shelf);
    await audit(ctx, { action: 'CREATE_PART', targetModel: 'Part', targetId: part._id });
    return { part };
  });
};

const updatePart = (ctx, id, input) =>
  withTransaction(async () => {
    const part = await loadPart(ctx.user, id);
    const fields = pick(input, UPDATE_FIELDS);
    if (ctx.user.role === 'employee') return { request: await requests.requestEdit(ctx, part, fields, input.reason) };

    if (fields.partNumber) await assertNumberFree(fields.partNumber, part.branch, part._id);
    const wasActive = part.isActive;
    part.set(fields);
    part.lastModifiedBy = actorId(ctx.user);
    await part.save();
    // Making it inactive removes it, so it settles what was asked about it
    if (wasActive && !part.isActive)
      await closeRequestsFor(part._id, { by: actorId(ctx.user), reason: 'The part was removed' });
    if (fields.shelf !== undefined) await rememberShelf(part.branch, part.shelf);
    await audit(ctx, { action: 'UPDATE_PART', targetModel: 'Part', targetId: part._id });
    return { part };
  });

const deactivateBatch = async (ctx, partId, batchId) => {
  const part = await loadPart(ctx.user, partId);
  const batch = part.vendorBatches.id(batchId);
  if (!batch) throw new AppError('Batch not found.', 404);
  batch.isActive = false;
  part.lastModifiedBy = actorId(ctx.user);
  await part.save();
  await audit(ctx, { action: 'DEACTIVATE_BATCH', targetModel: 'Part', targetId: part._id });
  return part;
};

// Parts are kept for the records that name them
const retirePart = async (part, userId) => {
  part.isActive = false;
  part.lastModifiedBy = userId;
  await part.save();
  await closeRequestsFor(part._id, { by: userId, reason: 'The part was removed' });
};

const deletePart = (ctx, id, input) =>
  withTransaction(async () => {
    const part = await loadPart(ctx.user, id);
    if (ctx.user.role === 'employee') return { request: await requests.requestDelete(ctx, part, input?.reason) };

    await retirePart(part, actorId(ctx.user));
    await audit(ctx, { action: 'DELETE_PART', targetModel: 'Part', targetId: part._id, severity: 'medium' });
    return { part };
  });

module.exports = {
  retirePart,
  assertNumberFree,
  listParts,
  getPart,
  createPart,
  updatePart,
  deactivateBatch,
  deletePart,
};
