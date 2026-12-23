const CreditNote = require('./credit-note.model');
const { findSale, LIST_BRANCH } = require('./sales.service');
const { parseLines } = require('./sales.input');
const { text } = require('../../shared/input');
const { returnAmounts } = require('./refund');
const { AppError } = require('../../shared/errors');
const { actorId } = require('../../shared/actor');
const { lineKey, moveStock } = require('../../shared/stock');
const { PAYMENT_MODES } = require('../../shared/payments');
const { withTransaction } = require('../../shared/transaction');
const { toPaise } = require('../../shared/money');
const { audit } = require('../../shared/audit');

const mergeQuantities = (lines) => {
  const quantities = new Map();
  for (const line of lines) quantities.set(lineKey(line), (quantities.get(lineKey(line)) || 0) + line.qty);
  return quantities;
};

// Books the quantities on the sale and returns the lines being handed back
const takeReturnedLines = (sale, quantities) =>
  [...quantities].map(([key, qty]) => {
    const item = sale.items.find((line) => lineKey(line) === key);
    if (!item) throw new AppError('That part is not on this sale.', 400);
    const left = item.qty - item.returnedQty;
    if (qty > left) throw new AppError(`Only ${left} of ${item.partName} can still be returned.`, 400);
    item.returnedQty += qty;
    const { partId, partNumber, partName, vendorBatchId, sellingPrice } = item;
    return { partId, partNumber, partName, vendorBatchId, sellingPrice, qty };
  });

const grossPaise = (items, quantityOf) =>
  items.reduce((sum, item) => sum + toPaise(item.sellingPrice) * quantityOf(item), 0);

const gstOfOriginal = ({ invoice, saleNo, createdAt }) => ({
  gstin: invoice?.gstin,
  partsHsn: invoice?.partsHsn,
  partsRate: invoice?.partsRate,
  originalNumber: invoice?.number || saleNo,
  originalDate: invoice?.issuedAt || createdAt,
});

const applyReturn = async (ctx, sale, quantities, { refundMode, reason }) => {
  const returnedBefore = grossPaise(sale.items, (item) => item.returnedQty);
  const lines = takeReturnedLines(sale, quantities);
  const returnedNow = grossPaise(lines, (line) => line.qty);
  const amounts = returnAmounts({
    total: toPaise(sale.totalAmount),
    subtotal: toPaise(sale.subtotal),
    returnedBefore,
    returnedNow,
    balance: toPaise(sale.balanceAmount),
  });
  if (amounts.refund > 0 && !PAYMENT_MODES.includes(refundMode))
    throw new AppError('Refund mode is required (Cash, UPI or Card).', 400);

  // The whole value leaves the bill; the part paid back also leaves the money received
  sale.creditedAmount = (toPaise(sale.creditedAmount) + amounts.value) / 100;
  sale.refundedAmount = (toPaise(sale.refundedAmount) + amounts.refund) / 100;

  const creditNote = await CreditNote.create({
    sale: sale._id,
    branch: sale.branch,
    items: lines,
    grossAmount: returnedNow / 100,
    discountShare: amounts.discountShare / 100,
    totalAmount: amounts.value / 100,
    balanceReduced: amounts.balanceReduced / 100,
    refundAmount: amounts.refund / 100,
    refundMode: amounts.refund > 0 ? refundMode : undefined,
    reason,
    ...gstOfOriginal(sale),
    createdBy: actorId(ctx.user),
  });
  await moveStock(lines, [], actorId(ctx.user));
  await sale.save();
  return creditNote;
};

const returnItems = async (ctx, saleId, input) => {
  const quantities = mergeQuantities(parseLines(input.items));
  const details = { refundMode: input.refundMode, reason: text(input.reason) || undefined };

  const { sale, creditNote } = await withTransaction(async () => {
    const current = await findSale(ctx.user, saleId);
    const note = await applyReturn(ctx, current, quantities, details);
    await audit(ctx, {
      action: 'RETURN_SALE',
      targetModel: 'Sale',
      targetId: current._id,
      branch: current.branch,
      severity: 'medium',
      meta: { creditNote: note.number, totalAmount: note.totalAmount },
    });
    return { sale: current, creditNote: note };
  });
  return { sale: await sale.populate('branch', LIST_BRANCH), creditNote };
};

module.exports = { returnItems };
