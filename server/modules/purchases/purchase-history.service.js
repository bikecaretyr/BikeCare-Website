// Single and bulk purchases read as one list of rows
const Part = require('../inventory/part.model');
const Vendor = require('../vendors/vendor.model');
const PurchaseEntry = require('./purchase-entry.model');
const Purchase = require('./purchase.model');
const { scopedBranch } = require('../../shared/branch');
const { pageParams, searchFilter, pageOf } = require('../../shared/paginate');

const DUE_SOON_MS = 3 * 24 * 60 * 60 * 1000;
const UNPAID = { paymentPaid: { $ne: true } };

const SHARED_FIELDS = {
  vendor: 1,
  branch: 1,
  paymentDueDate: 1,
  paymentPaid: { $ifNull: ['$paymentPaid', false] },
  paymentPaidAt: 1,
  notes: 1,
  createdAt: 1,
};

const SINGLE_ROW = {
  ...SHARED_FIELDS,
  kind: { $literal: 'single' },
  items: [{ part: '$part', qty: '$qty', purchaseCost: '$purchasePrice', sellingPrice: '$sellingPrice' }],
  miscCost: { $literal: 0 },
  totalCost: { $round: [{ $multiply: [{ $ifNull: ['$qty', 0] }, { $ifNull: ['$purchasePrice', 0] }] }, 2] },
};

const BULK_ROW = {
  ...SHARED_FIELDS,
  kind: { $literal: 'bulk' },
  items: {
    $map: {
      input: { $ifNull: ['$items', []] },
      as: 'item',
      in: {
        part: '$$item.partId',
        qty: '$$item.qty',
        purchaseCost: '$$item.purchaseCost',
        sellingPrice: '$$item.sellingPrice',
      },
    },
  },
  miscCost: { $ifNull: ['$miscCost', 0] },
  totalCost: 1,
};

// Aggregation does not cast IDs as find() does
const cast = (Model, filter) => Model.find(filter).cast();

const mergedRows = (entryFilter, bulkFilter) => [
  { $match: cast(PurchaseEntry, entryFilter) },
  { $project: SINGLE_ROW },
  {
    $unionWith: {
      coll: Purchase.collection.name,
      pipeline: [{ $match: cast(Purchase, bulkFilter) }, { $project: BULK_ROW }],
    },
  },
];

const populateRows = (rows) =>
  PurchaseEntry.populate(rows, [
    { path: 'vendor', model: Vendor, select: 'name phone paymentDueDays' },
    { path: 'branch', model: 'Branch', select: 'name code' },
    { path: 'items.part', model: Part, select: 'partNumber partName brand' },
  ]);

const searchMatches = async (search, branchFilter) => {
  const byName = searchFilter(search, ['name']);
  if (!byName.$or) return null;
  const [vendors, parts] = await Promise.all([
    Vendor.find(byName).distinct('_id'),
    Part.find({ ...branchFilter, ...searchFilter(search, ['partNumber', 'partName']) }).distinct('_id'),
  ]);
  return { vendors, parts };
};

// The two collections differ only in where they keep the part ID
const filterFor = (partField, common, query, matches) => {
  const and = [];
  if (query.part) and.push({ [partField]: query.part });
  if (matches) and.push({ $or: [{ vendor: { $in: matches.vendors } }, { [partField]: { $in: matches.parts } }] });
  return and.length ? { ...common, $and: and } : common;
};

const countUnpaid = async (branchFilter, paymentDueDate) => {
  const filter = { ...branchFilter, ...UNPAID, paymentDueDate };
  const counts = await Promise.all([PurchaseEntry.countDocuments(filter), Purchase.countDocuments(filter)]);
  return counts[0] + counts[1];
};

const summarise = async (branchFilter) => {
  const now = new Date();
  const [overdue, dueSoon] = await Promise.all([
    countUnpaid(branchFilter, { $lt: now }),
    countUnpaid(branchFilter, { $gte: now, $lte: new Date(now.getTime() + DUE_SOON_MS) }),
  ]);
  return { overdue, dueSoon };
};

const listPurchases = async (ctx, query) => {
  const branch = scopedBranch(ctx.user, query.branch);
  const branchFilter = branch ? { branch } : {};
  const common = {
    ...branchFilter,
    ...(query.vendor && { vendor: query.vendor }),
    ...(query.unpaid === 'true' && UNPAID),
  };
  const matches = await searchMatches(query.search, branchFilter);
  const paging = pageParams(query);

  const [[result], summary] = await Promise.all([
    PurchaseEntry.aggregate([
      ...mergedRows(filterFor('part', common, query, matches), filterFor('items.partId', common, query, matches)),
      { $sort: { createdAt: -1, _id: -1 } },
      { $facet: { rows: [{ $skip: paging.skip }, { $limit: paging.limit }], total: [{ $count: 'count' }] } },
    ]),
    summarise(branchFilter),
  ]);

  const purchases = await populateRows(result.rows);
  return { ...pageOf(paging, result.total[0]?.count || 0, purchases), purchases, summary };
};

const findRow = async (id) => {
  const rows = await PurchaseEntry.aggregate(mergedRows({ _id: id }, { _id: id }));
  const [row] = await populateRows(rows);
  return row;
};

module.exports = { listPurchases, findRow };
