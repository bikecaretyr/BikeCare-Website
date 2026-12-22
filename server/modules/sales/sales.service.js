const Sale = require('./sale.model');
const CreditNote = require('./credit-note.model');
const Branch = require('../branches/branch.model');
const Part = require('../inventory/part.model');
const { parseLines, parsePayment, parseCustomer, toPrice, text } = require('./sales.input');
const { AppError } = require('../../shared/errors');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { resolveItems, moveStock } = require('../../shared/stock');
const { withTransaction } = require('../../shared/transaction');
const { nextInvoiceNumber } = require('../../shared/numbering');
const { pageParams, searchFilter, pageOf } = require('../../shared/paginate');
const { toPaise } = require('../../shared/money');
const { audit } = require('../../shared/audit');

const LIST_BRANCH = 'name code';
const BILL_BRANCH = 'name code address phone whatsapp email gst';
const SEARCH_FIELDS = ['saleNo', 'invoice.number', 'customerName', 'customerPhone'];

const lineKey = (line) => `${line.partId}|${line.vendorBatchId}`;

// The price asked for each part and batch, where the client gave one
const askedPrices = (lines) => {
  const prices = new Map();
  for (const line of lines) {
    if (line.sellingPrice === undefined) continue;
    const key = lineKey(line);
    if (prices.has(key) && prices.get(key) !== line.sellingPrice)
      throw new AppError('The same item has two different prices.', 400);
    prices.set(key, line.sellingPrice);
  }
  return prices;
};

const assertActiveParts = async (lines) => {
  const inactive = await Part.findOne({ _id: { $in: lines.map((line) => line.partId) }, isActive: false });
  if (inactive) throw new AppError(`Part ${inactive.partName} is no longer active.`, 400);
};

const priceLines = async (user, lines, branchId) => {
  const prices = askedPrices(lines);
  const resolved = await resolveItems(lines, branchId);
  await assertActiveParts(resolved);

  return resolved.map((line) => {
    const batchPrice = toPrice(line.sellingPrice, 'Price');
    const sellingPrice = prices.get(lineKey(line)) ?? batchPrice;
    if (user.role === 'employee' && sellingPrice !== batchPrice)
      throw new AppError('Employees cannot change prices.', 403);
    return { ...line, sellingPrice };
  });
};

const assertPayable = ({ items, discount, payment, customer }) => {
  const subtotal = items.reduce((sum, item) => sum + toPaise(item.sellingPrice) * item.qty, 0);
  const total = subtotal - toPaise(discount);
  const paid = toPaise(payment?.amount);
  if (total < 0) throw new AppError('Discount cannot exceed the subtotal.', 400);
  if (paid > total) throw new AppError(`Amount exceeds balance due (${total / 100}).`, 400);
  if (paid < total && !(customer.customerName && customer.customerPhone))
    throw new AppError('Customer name and phone number are required when a balance is due.', 400);
};

// Only a branch with a GSTIN issues tax invoices
const invoiceFor = async ({ code, gst }) => {
  if (!gst?.number) return undefined;
  const issuedAt = new Date();
  return {
    number: await nextInvoiceNumber(code, issuedAt),
    issuedAt,
    gstin: gst.number,
    partsHsn: gst.partsHsn,
    partsRate: gst.partsRate,
  };
};

const createSale = async (ctx, input) => {
  const { user } = ctx;
  const branchId = scopedBranch(user, text(input.branch));
  if (!branchId) throw new AppError('Branch is required.', 400);

  const lines = parseLines(input.items);
  const customer = parseCustomer(input);
  const discount = toPrice(input.discount ?? 0, 'Discount');
  if (user.role === 'employee' && discount > 0) throw new AppError('Employees cannot give discounts.', 403);
  const payment = input.payment ? parsePayment(input.payment) : null;

  const sale = await withTransaction(async () => {
    const branch = await Branch.findById(branchId);
    if (!branch) throw new AppError('Branch not found.', 404);
    const items = await priceLines(user, lines, branch._id);
    assertPayable({ items, discount, payment, customer });

    const created = new Sale({
      ...customer,
      branch: branch._id,
      items,
      discount,
      note: text(input.note) || undefined,
      paymentHistory: payment ? [{ ...payment, receivedBy: actorId(user) }] : [],
      createdBy: actorId(user),
    });
    await created.validate();
    await moveStock([], items, actorId(user));
    created.invoice = await invoiceFor(branch);
    return created.save();
  });

  await audit(ctx, {
    action: 'CREATE_SALE',
    targetModel: 'Sale',
    targetId: sale._id,
    branch: sale.branch,
    meta: { saleNo: sale.saleNo, totalAmount: sale.totalAmount },
  });
  return sale.populate('branch', LIST_BRANCH);
};

const dayRange = (from, to) => {
  const range = {};
  // Days are Indian days, whatever the server's time zone
  if (from) range.$gte = new Date(`${from}T00:00:00+05:30`);
  if (to) range.$lte = new Date(`${to}T23:59:59.999+05:30`);
  return from || to ? { createdAt: range } : {};
};

const listFilter = (user, query) => {
  const branch = scopedBranch(user, text(query.branch));
  const status = text(query.status);
  const paymentStatus = text(query.paymentStatus);
  return {
    ...(branch && { branch }),
    ...(status && { status }),
    ...(paymentStatus && { paymentStatus }),
    ...dayRange(text(query.dateFrom), text(query.dateTo)),
    ...searchFilter(query.search, SEARCH_FIELDS),
  };
};

const listSales = async (ctx, query) => {
  const params = pageParams(query);
  const filter = listFilter(ctx.user, query);
  const [sales, total] = await Promise.all([
    Sale.find(filter)
      .populate('branch', LIST_BRANCH)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .skip(params.skip)
      .limit(params.limit),
    Sale.countDocuments(filter),
  ]);
  return { ...pageOf(params, total, sales), sales };
};

const findSale = async (user, id) => {
  const sale = await Sale.findById(id);
  if (!sale) throw new AppError('Sale not found.', 404);
  assertBranch(user, sale.branch);
  return sale;
};

const getSale = async (ctx, id) => {
  const sale = await findSale(ctx.user, id);
  await sale.populate([
    { path: 'branch', select: BILL_BRANCH },
    { path: 'createdBy', select: 'name' },
  ]);
  const creditNotes = await CreditNote.find({ sale: sale._id }).sort({ createdAt: 1, _id: 1 });
  return { sale, creditNotes };
};

const addPayment = async (ctx, id, input) => {
  const payment = parsePayment(input);

  const sale = await withTransaction(async () => {
    const current = await findSale(ctx.user, id);
    if (current.balanceAmount <= 0) throw new AppError('This sale is already fully paid.', 400);
    if (payment.amount > current.balanceAmount)
      throw new AppError(`Amount exceeds balance due (${current.balanceAmount}).`, 400);
    current.paymentHistory.push({
      ...payment,
      note: payment.note || 'Credit balance collected',
      receivedBy: actorId(ctx.user),
    });
    return current.save();
  });

  await audit(ctx, {
    action: 'ADD_SALE_PAYMENT',
    targetModel: 'Sale',
    targetId: sale._id,
    branch: sale.branch,
    meta: { amount: payment.amount, mode: payment.mode },
  });
  return sale.populate('branch', LIST_BRANCH);
};

module.exports = { createSale, listSales, getSale, findSale, addPayment, LIST_BRANCH };
