const Shelf = require('./shelf.model');
const Part = require('../inventory/part.model');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { withTransaction } = require('../../shared/transaction');

const { shelfName } = Shelf;

const loadShelf = async (user, id) => {
  const shelf = await Shelf.findById(id);
  if (!shelf) throw new AppError('Shelf not found.', 404);
  assertBranch(user, shelf.branch);
  return shelf;
};

// Each shelf with the number of parts on it
const listShelves = async (ctx, query) => {
  const branch = scopedBranch(ctx.user, query.branch);
  if (!branch) throw new AppError('Branch required.', 400);
  const shelves = await Shelf.find({ branch }).collation({ locale: 'en', numericOrdering: true }).sort({ name: 1 });
  const counts = await Part.aggregate([
    { $match: { branch: { $in: shelves.map((s) => s.branch) }, isActive: true, shelf: { $nin: [null, ''] } } },
    { $group: { _id: '$shelf', parts: { $sum: 1 } } },
  ]);
  const partsOn = new Map(counts.map((c) => [c._id, c.parts]));
  return shelves.map(({ _id, name }) => ({ _id, name, parts: partsOn.get(name) ?? 0 }));
};

// Puts a part's shelf on the branch's list. The write also makes a simultaneous rename or removal conflict and retry.
const rememberShelf = async (branch, name) => {
  if (name) await Shelf.updateOne({ branch, name }, { $set: { updatedAt: new Date() } }, { upsert: true });
};

const renameShelf = (ctx, id, input) =>
  withTransaction(async () => {
    const shelf = await loadShelf(ctx.user, id);
    const from = shelf.name;
    const to = shelfName(input.name);
    if (await Shelf.exists({ branch: shelf.branch, name: to, _id: { $ne: shelf._id } }))
      throw new AppError(`Shelf ${to} already exists in this branch.`, 409);

    shelf.name = to;
    await shelf.save();
    await Part.updateMany({ branch: shelf.branch, shelf: from }, { shelf: to });
    await audit(ctx, {
      action: 'RENAME_SHELF',
      targetModel: 'Shelf',
      targetId: shelf._id,
      branch: shelf.branch,
      meta: { from, to },
    });
    return shelf;
  });

// The parts stay, without a shelf
const removeShelf = (ctx, id) =>
  withTransaction(async () => {
    const shelf = await loadShelf(ctx.user, id);
    await shelf.deleteOne();
    await Part.updateMany({ branch: shelf.branch, shelf: shelf.name }, { $unset: { shelf: 1 } });
    await audit(ctx, {
      action: 'DELETE_SHELF',
      targetModel: 'Shelf',
      targetId: shelf._id,
      branch: shelf.branch,
      meta: { name: shelf.name },
      severity: 'medium',
    });
  });

module.exports = { listShelves, rememberShelf, renameShelf, removeShelf };
