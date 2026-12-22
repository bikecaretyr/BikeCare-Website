const Part = require('../inventory/part.model');
const { AppError } = require('../../shared/errors');
const { resolveItems } = require('../../shared/stock');

const lineKey = (line) => `${line.partId}|${line.vendorBatchId}`;

const assertActive = async (lines) => {
  const inactive = await Part.findOne({ _id: { $in: lines.map((line) => line.partId) }, isActive: false });
  if (inactive) throw new AppError(`Part ${inactive.partName} is no longer active.`, 400);
};

const assertPartsInBranch = async (items, branchId) => {
  const ids = items.map((item) => item.partId);
  if (await Part.exists({ _id: { $in: ids }, branch: { $ne: branchId } }))
    throw new AppError('Spare parts must belong to the job branch.', 400);
};

// Lines for spares the job does not hold yet, priced from their batches
const newLines = async (items, branchId) => {
  const requested = Array.isArray(items) ? items.map((item) => item && { ...item, qty: item.qty ?? 1 }) : [];
  const lines = await resolveItems(requested, branchId);
  await assertActive(lines);
  return lines;
};

const addLines = (current, additions) => {
  const lines = new Map(current.map((line) => [lineKey(line), line.toObject()]));
  for (const addition of additions) {
    const line = lines.get(lineKey(addition));
    if (line) line.qty += addition.qty;
    else lines.set(lineKey(addition), addition);
  }
  return [...lines.values()];
};

// A line already on the job survives the loss of its part or batch
const editedLine = async (item, current) => {
  const part = await Part.findById(item.partId);
  const batch = part?.vendorBatches.id(item.vendorBatchId);
  if (!current && !batch) throw new AppError('Selected part or vendor batch was not found.', 400);

  // A price in the request is a deliberate invoice edit
  const price = Number(item.sellingPrice);
  return {
    partId: item.partId,
    partNumber: part?.partNumber ?? current?.partNumber,
    partName: part?.partName ?? current?.partName,
    vendorBatchId: item.vendorBatchId,
    vendorName: batch?.vendorName ?? current?.vendorName,
    sellingPrice: price > 0 ? price : (current?.sellingPrice ?? batch?.sellingPrice),
    qty: parseInt(item.qty, 10),
  };
};

// The full list of lines after an edit that sends every spare on the job
const replaceLines = async (job, items) => {
  const current = new Map(job.sparesUsed.map((line) => [lineKey(line), line]));
  const incoming = new Map();
  for (const item of items) {
    if (item?.partId && item.vendorBatchId) incoming.set(lineKey(item), item);
  }

  const increased = [...incoming].filter(([key, item]) => Number(item.qty) > (current.get(key)?.qty || 0));
  await assertPartsInBranch(
    increased.map(([, item]) => item),
    job.branch
  );

  const lines = [];
  for (const [key, item] of incoming) {
    if (parseInt(item.qty, 10) >= 1) lines.push(await editedLine(item, current.get(key)));
  }
  await assertActive(lines.filter((line) => !current.has(lineKey(line))));
  return lines;
};

module.exports = { newLines, addLines, replaceLines };
