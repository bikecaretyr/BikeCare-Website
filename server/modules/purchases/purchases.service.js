const Part = require('../inventory/part.model');
const Vendor = require('../vendors/vendor.model');
const PurchaseEntry = require('./purchase-entry.model');
const Purchase = require('./purchase.model');
const { findRow } = require('./purchase-history.service');
const { assertVendorVisible } = require('../vendors/vendors.service');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { addBatch } = require('../../shared/stock');
const { roundMoney } = require('../../shared/money');
const { withTransaction } = require('../../shared/transaction');

const isAmount = (value) => String(value ?? '').trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0;
const isQuantity = (value) => Number.isInteger(Number(value)) && Number(value) >= 1;

const loadVendor = async (id) => {
  const vendor = await Vendor.findById(id);
  if (!vendor) throw new AppError('Vendor not found.', 404);
  return vendor;
};

const assertInInventory = (part) => {
  if (!part.isActive) throw new AppError(`Part ${part.partNumber} has been removed from inventory.`, 400);
};

const assertStockLine = ({ vendorId, qty, purchasePrice, sellingPrice }) => {
  if (!vendorId) throw new AppError('Vendor is required.', 400);
  if (!isQuantity(qty)) throw new AppError('Quantity must be at least 1.', 400);
  if (!isAmount(purchasePrice)) throw new AppError('Purchase price is required.', 400);
  if (!isAmount(sellingPrice)) throw new AppError('Selling price is required.', 400);
};

const dueDateFor = (vendor) => {
  if (vendor.paymentDueDays == null) return undefined;
  const due = new Date();
  due.setDate(due.getDate() + vendor.paymentDueDays);
  return due;
};

const recordPurchase = (ctx, partId, input) =>
  withTransaction(async () => {
    const part = await Part.findById(partId);
    if (!part) throw new AppError('Part not found.', 404);
    assertBranch(ctx.user, part.branch);
    assertStockLine(input);
    assertInInventory(part);
    const vendor = await loadVendor(input.vendorId);
    assertVendorVisible(ctx.user, vendor);

    const { purchasePrice, sellingPrice, notes } = input;
    const qty = Number(input.qty);
    const userId = actorId(ctx.user);
    const batch = await addBatch(part, { vendor, purchasePrice, sellingPrice, qty }, userId);
    const purchaseEntry = await PurchaseEntry.create({
      vendor: vendor._id,
      part: part._id,
      branch: part.branch,
      qty,
      purchasePrice,
      sellingPrice,
      batchId: batch._id,
      paymentDueDate: dueDateFor(vendor),
      notes,
      createdBy: userId,
    });

    await audit(ctx, {
      action: 'RECORD_PURCHASE',
      targetModel: 'Part',
      targetId: part._id,
      meta: { vendorId: input.vendorId, qty, sellingPrice },
    });
    return { part, vendor, purchaseEntry };
  });

const parseItem = (item) => {
  if (!item?.partId) throw new AppError('Each item needs a part.', 400);
  if (!isQuantity(item.qty)) throw new AppError('Quantity must be at least 1 for each item.', 400);
  if (!isAmount(item.purchaseCost)) throw new AppError('Purchase cost is required for each item.', 400);
  if (!isAmount(item.sellingPrice)) throw new AppError('Selling price is required for each item.', 400);
  return {
    partId: String(item.partId),
    qty: Number(item.qty),
    purchaseCost: Number(item.purchaseCost),
    sellingPrice: Number(item.sellingPrice),
  };
};

const parseBulk = ({ vendorId, items, miscCost }) => {
  if (!vendorId) throw new AppError('Vendor is required.', 400);
  if (!Array.isArray(items) || items.length === 0) throw new AppError('At least one item is required.', 400);
  const misc = miscCost || 0;
  if (!isAmount(misc)) throw new AppError('Misc cost must be 0 or more.', 400);
  return { items: items.map(parseItem), miscCost: Number(misc) };
};

// One document per part, so a part listed twice gets both batches
const loadParts = async (items, branchId) => {
  const parts = new Map();
  for (const { partId } of items) {
    if (parts.has(partId)) continue;
    const part = await Part.findById(partId);
    if (!part) throw new AppError(`Part ${partId} not found.`, 404);
    if (String(part.branch) !== String(branchId))
      throw new AppError(`Part ${part.partNumber} is not in this branch.`, 400);
    assertInInventory(part);
    parts.set(partId, part);
  }
  return parts;
};

const totalOf = (items, miscCost) =>
  roundMoney(items.reduce((sum, item) => sum + item.qty * item.purchaseCost, miscCost));

const createPurchase = (ctx, input) =>
  withTransaction(async () => {
    const { items, miscCost } = parseBulk(input);
    const vendor = await loadVendor(input.vendorId);
    const branch = scopedBranch(ctx.user, input.branch || ctx.user.branch);
    if (!branch) throw new AppError('Branch is required.', 400);
    if (vendor.branches?.length && !vendor.branches.some((b) => String(b) === String(branch)))
      throw new AppError('Vendor is not assigned to this branch.', 400);
    const parts = await loadParts(items, branch);

    const userId = actorId(ctx.user);
    const purchase = await Purchase.create({
      vendor: vendor._id,
      branch,
      items,
      miscCost,
      totalCost: totalOf(items, miscCost),
      paymentDueDate: input.paymentDueDate || undefined,
      notes: input.notes,
      createdBy: userId,
    });
    for (const { partId, qty, purchaseCost, sellingPrice } of items) {
      await addBatch(parts.get(partId), { vendor, purchasePrice: purchaseCost, sellingPrice, qty }, userId);
    }

    await audit(ctx, { action: 'CREATE_PURCHASE', targetModel: 'Purchase', targetId: purchase._id });
    return purchase;
  });

// Only the payment fields are written, so old records missing other fields can still be paid
const markPaid = async (ctx, id) => {
  for (const Model of [PurchaseEntry, Purchase]) {
    const record = await Model.findById(id, 'branch');
    if (!record) continue;
    assertBranch(ctx.user, record.branch);
    await Model.updateOne({ _id: record._id }, { paymentPaid: true, paymentPaidAt: new Date() });
    await audit(ctx, { action: 'MARK_PURCHASE_PAID', targetModel: Model.modelName, targetId: record._id });
    return findRow(record._id);
  }
  throw new AppError('Purchase not found.', 404);
};

module.exports = { recordPurchase, createPurchase, markPaid };
