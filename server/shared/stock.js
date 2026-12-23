const Part = require('../modules/inventory/part.model');
const { AppError } = require('./errors');

// One line per part and vendor batch, on jobs and sales alike
const lineKey = (line) => `${line.partId}|${line.vendorBatchId}`;

const assertActiveParts = async (lines) => {
  const inactive = await Part.findOne({ _id: { $in: lines.map((line) => line.partId) }, isActive: false });
  if (inactive) throw new AppError(`Part ${inactive.partName} is no longer active.`, 400);
};

// Spares a job currently has out of stock
const heldSpares = (job) => (job.stockReturned ? [] : [...(job.sparesUsed || [])]);

// Move batch stock from the `before` spare list to the `after` list.
// Everything is checked first, so a shortage leaves all stock untouched.
const moveStock = async (before, after, userId) => {
  const changes = new Map();
  const tally = (spares, sign) => {
    for (const s of spares) {
      if (!s?.partId || !s.vendorBatchId) continue;
      const key = lineKey(s);
      const change = changes.get(key) || { partId: String(s.partId), batchId: s.vendorBatchId, take: 0 };
      change.take += sign * (Number(s.qty) || 0);
      changes.set(key, change);
    }
  };
  tally(before, -1);
  tally(after, 1);

  const parts = new Map();
  for (const { partId, batchId, take } of changes.values()) {
    if (take === 0) continue;
    const part = parts.get(partId) || (await Part.findById(partId));
    const batch = part?.vendorBatches.id(batchId);

    if (take > 0) {
      if (!part) throw new AppError('Part not found.', 404);
      if (!batch || !batch.isActive)
        throw new AppError(`Selected vendor batch is no longer available for part ${part.partName}.`, 400);
      if (batch.stock < take)
        throw new AppError(
          `Not enough stock for ${part.partName} from vendor ${batch.vendorName}. Available: ${batch.stock}.`,
          400
        );
    }
    if (!batch) continue; // nothing left to return the stock to

    batch.stock -= take;
    part.lastModifiedBy = userId;
    parts.set(partId, part);
  }

  for (const part of parts.values()) await part.save();
};

const assertSellable = (part, batch, qty, branchId) => {
  if (!part) throw new AppError('Part not found.', 404);
  if (String(part.branch) !== String(branchId)) throw new AppError('Parts must belong to the same branch.', 400);
  if (!batch || !batch.isActive)
    throw new AppError(`Selected vendor batch is no longer available for part ${part.partName}.`, 400);
  if (qty < 1) throw new AppError('Quantity must be at least 1.', 400);
};

// Turns [{ partId, vendorBatchId, qty }] into spare lines filled from the batch. Moves no stock.
const resolveItems = async (items, branchId) => {
  const lines = new Map();
  for (const item of items || []) {
    if (!item?.partId || !item.vendorBatchId) continue;
    const part = await Part.findById(item.partId);
    const batch = part?.vendorBatches.id(item.vendorBatchId);
    const qty = parseInt(item.qty, 10) || 0;
    assertSellable(part, batch, qty, branchId);

    const key = lineKey({ partId: part._id, vendorBatchId: batch._id });
    const line = lines.get(key);
    if (line) line.qty += qty;
    else
      lines.set(key, {
        partId: part._id,
        partNumber: part.partNumber,
        partName: part.partName,
        vendorBatchId: batch._id,
        vendorName: batch.vendorName,
        sellingPrice: batch.sellingPrice,
        qty,
      });
  }
  return [...lines.values()];
};

// Adds a purchased batch to a part and returns it
const addBatch = async (part, { vendor, purchasePrice, sellingPrice, qty }, userId) => {
  const now = new Date();
  part.vendorBatches.push({
    vendorId: vendor._id,
    vendorName: vendor.name,
    purchasePrice,
    sellingPrice,
    stock: qty,
    purchasedAt: now,
    isActive: true,
  });
  part.lastRestockedAt = now;
  part.lastModifiedBy = userId;
  await part.save();
  return part.vendorBatches[part.vendorBatches.length - 1];
};

module.exports = { lineKey, assertActiveParts, heldSpares, moveStock, resolveItems, addBatch };
