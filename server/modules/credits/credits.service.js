const mongoose = require('mongoose');
const JobCard = require('../jobs/job.model');
const Sale = require('../sales/sale.model');
const Branch = require('../branches/branch.model');
const { AppError } = require('../../shared/errors');
const { scopedBranch } = require('../../shared/branch');
const { UNPAID_JOB, UNPAID_SALE } = require('../../shared/filters');
const { pageParams, searchFilter, pageOf } = require('../../shared/paginate');
const { roundMoney } = require('../../shared/money');

const SEARCH_FIELDS = ['number', 'customerName', 'customerPhone', 'vehicleNumber'];
const SHARED_FIELDS = ['customerName', 'customerPhone', 'branch', 'totalAmount', 'paidAmount', 'balanceAmount'];

// aggregate() does not cast strings, so the ID is converted here
const branchMatch = (user, requested) => {
  const branch = scopedBranch(user, requested);
  if (!branch) return {};
  if (!mongoose.isObjectIdOrHexString(branch)) throw new AppError('Invalid branch.', 400);
  return { branch: new mongoose.Types.ObjectId(String(branch)) };
};

const rowsFrom = (unpaid, branch, fields) => [
  { $match: { $and: [unpaid, branch] } },
  { $project: { ...Object.fromEntries(SHARED_FIELDS.map((field) => [field, 1])), ...fields } },
];

const unpaidRows = (branch, search) => [
  ...rowsFrom(UNPAID_JOB, branch, {
    kind: { $literal: 'job' },
    number: '$jobNo',
    vehicleNumber: 1,
    date: '$serviceInDate',
  }),
  {
    $unionWith: {
      coll: Sale.collection.name,
      pipeline: rowsFrom(UNPAID_SALE, branch, { kind: { $literal: 'sale' }, number: '$saleNo', date: '$createdAt' }),
    },
  },
  { $match: searchFilter(search, SEARCH_FIELDS) },
];

const listCredits = async (ctx, query) => {
  const params = pageParams(query);
  const [{ rows, totals }] = await JobCard.aggregate([
    ...unpaidRows(branchMatch(ctx.user, query.branch), query.search),
    {
      $facet: {
        rows: [{ $sort: { date: -1, _id: -1 } }, { $skip: params.skip }, { $limit: params.limit }],
        totals: [{ $group: { _id: null, outstanding: { $sum: '$balanceAmount' }, count: { $sum: 1 } } }],
      },
    },
  ]);
  await Branch.populate(rows, { path: 'branch', select: 'name code' });

  const { outstanding = 0, count = 0 } = totals[0] || {};
  return {
    ...pageOf(params, count, rows),
    credits: rows,
    summary: { outstanding: roundMoney(outstanding), count },
  };
};

module.exports = { listCredits };
