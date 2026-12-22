const Part = require('../models/Part');
const { AppError } = require('../middleware/errorHandler');

// Spares a job currently has out of stock
const heldSpares = (job) => (job.stockReturned ? [] : [...(job.sparesUsed || [])]);

// Move batch stock from the `before` spare list to the `after` list.
// Everything is checked first, so a shortage leaves all stock untouched.
const moveStock = async (before, after, userId) => {
  const changes = new Map();
  const tally = (spares, sign) => {
    for (const s of spares) {
      if (!s?.partId || !s.vendorBatchId) continue;
      const key = `${s.partId}|${s.vendorBatchId}`;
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
        throw new AppError(`Not enough stock for ${part.partName} from vendor ${batch.vendorName}. Available: ${batch.stock}.`, 400);
    }
    if (!batch) continue; // nothing left to return the stock to

    batch.stock -= take;
    part.lastModifiedBy = userId;
    parts.set(partId, part);
  }

  for (const part of parts.values()) await part.save();
};

module.exports = { heldSpares, moveStock };
