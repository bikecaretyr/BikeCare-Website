const mongoose = require('mongoose');
const JobCard = require('../jobs/job.model');
const Sale = require('../sales/sale.model');
const Part = require('../inventory/part.model');
const notifications = require('../notifications/notifications.service');
const { TIMEZONE, startOfToday, daysAgo, dateRange } = require('./period');
const { LOW_STOCK, UNPAID_JOB, UNPAID_SALE } = require('../../shared/filters');
const { roundMoney } = require('../../shared/money');
const { AppError } = require('../../shared/errors');
const { scopedBranch } = require('../../shared/branch');

const LIST_LIMIT = 100;

// aggregate() does not cast strings, so the ID is converted here
const branchMatch = (user, requested) => {
  const branch = scopedBranch(user, requested);
  if (!branch) return {};
  if (!mongoose.isValidObjectId(branch)) throw new AppError('Invalid branch.', 400);
  return { branch: new mongoose.Types.ObjectId(String(branch)) };
};

const sumOf = async (Model, match, field) => {
  const [row] = await Model.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: `$${field}` } } }]);
  return row?.total || 0;
};

// Sales less what was returned from them
const salesTotals = async (match) => {
  const [row] = await Sale.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        gross: { $sum: '$totalAmount' },
        returned: { $sum: '$creditedAmount' },
      },
    },
  ]);
  const { count = 0, gross = 0, returned = 0 } = row || {};
  return { count, gross: roundMoney(gross), returned: roundMoney(returned), net: roundMoney(gross - returned) };
};

const unpaidTotal = async (inScope) => {
  const [jobs, sales] = await Promise.all([
    sumOf(JobCard, { $and: [inScope, UNPAID_JOB] }, 'balanceAmount'),
    sumOf(Sale, { $and: [inScope, UNPAID_SALE] }, 'balanceAmount'),
  ]);
  return roundMoney(jobs + sales);
};

const getDashboard = async (ctx, query) => {
  const inScope = branchMatch(ctx.user, query.branch);
  const fromToday = { $gte: startOfToday() };
  const notCredit = { ...inScope, paymentMode: { $ne: 'Credit' } };

  const [totalJobs, todayJobs, totalRevenue, todayRevenue, pendingCredits, lowStockCount, pending, sales, salesToday] =
    await Promise.all([
      JobCard.countDocuments(inScope),
      JobCard.countDocuments({ ...inScope, serviceInDate: fromToday }),
      sumOf(JobCard, notCredit, 'totalAmount'),
      sumOf(JobCard, { ...notCredit, serviceInDate: fromToday }, 'totalAmount'),
      unpaidTotal(inScope),
      Part.countDocuments({ $and: [{ ...inScope, isActive: true }, LOW_STOCK] }),
      notifications.pendingCounts(ctx, query.branch),
      salesTotals(inScope),
      salesTotals({ ...inScope, createdAt: fromToday }),
    ]);

  return {
    totalJobs,
    todayJobs,
    totalRevenue,
    todayRevenue,
    pendingCredits,
    lowStockCount,
    ...pending,
    counterSales: { today: salesToday.net, total: sales.net },
  };
};

const jobsBy = (match, field, ...stages) =>
  JobCard.aggregate([
    { $match: match },
    { $group: { _id: `$${field}`, count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
    ...stages,
  ]);

const dailyRevenueOf = (inScope) =>
  JobCard.aggregate([
    { $match: { ...inScope, serviceInDate: { $gte: daysAgo(30) } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$serviceInDate', timezone: TIMEZONE } },
        revenue: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

const jobTotals = async (match) => {
  const [totals] = await JobCard.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        totalJobs: { $sum: 1 },
        totalDiscount: { $sum: '$discount' },
        totalLabour: { $sum: '$labourCharge' },
        totalSpares: { $sum: '$sparesCost' },
      },
    },
  ]);
  return totals || {};
};

const getRevenueReport = async (ctx, query) => {
  const inScope = branchMatch(ctx.user, query.branch);
  const range = dateRange(query.period);
  const jobs = range ? { ...inScope, serviceInDate: range } : inScope;

  const [totals, revenueByBrand, revenueByMode, revenueByService, revenueByMechanic, dailyRevenue, counterSales] =
    await Promise.all([
      jobTotals(jobs),
      jobsBy(jobs, 'brand', { $sort: { revenue: -1 } }),
      jobsBy(jobs, 'paymentMode'),
      jobsBy(jobs, 'serviceMode', { $sort: { count: -1 } }),
      jobsBy(jobs, 'mechanic', { $sort: { revenue: -1 } }, { $limit: 10 }),
      dailyRevenueOf(inScope),
      salesTotals(range ? { ...inScope, createdAt: range } : inScope),
    ]);

  return {
    totals,
    revenueByBrand,
    revenueByMode,
    revenueByService,
    revenueByMechanic,
    dailyRevenue,
    counterSales,
  };
};

// Valued at cost: each active batch's purchase price times its stock
const stockValue = async (match) => {
  const [row] = await Part.aggregate([
    { $match: match },
    { $unwind: '$vendorBatches' },
    { $match: { 'vendorBatches.isActive': true } },
    { $group: { _id: null, total: { $sum: { $multiply: ['$vendorBatches.stock', '$vendorBatches.purchasePrice'] } } } },
  ]);
  return row?.total || 0;
};

const getInventoryReport = async (ctx, query) => {
  const active = { ...branchMatch(ctx.user, query.branch), isActive: true };
  const low = { $and: [active, LOW_STOCK] };
  const [totalParts, lowStockCount, totalInventoryValue, lowStock, allParts] = await Promise.all([
    Part.countDocuments(active),
    Part.countDocuments(low),
    stockValue(active),
    Part.find(low).sort({ totalStock: 1, _id: 1 }).limit(LIST_LIMIT),
    Part.find(active).populate('branch', 'name').sort({ partName: 1, _id: 1 }).limit(LIST_LIMIT),
  ]);
  return { totalParts, lowStockCount, totalInventoryValue, lowStock, allParts };
};

module.exports = { getDashboard, getRevenueReport, getInventoryReport };
