// Combine these with other conditions through $and, so no $or or $expr is overwritten

const LOW_STOCK = { $expr: { $and: [{ $lte: ['$totalStock', '$minStock'] }, { $gt: ['$minStock', 0] }] } };

const UNPAID_JOB = {
  balanceAmount: { $gt: 0 },
  $or: [{ status: 'Delivered' }, { status: { $ne: 'Cancelled' }, paymentMode: 'Credit' }],
};

const UNPAID_SALE = { balanceAmount: { $gt: 0 } };

module.exports = { LOW_STOCK, UNPAID_JOB, UNPAID_SALE };
