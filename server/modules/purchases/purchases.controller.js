const Part = require('../inventory/part.model');
const Vendor = require('../vendors/vendor.model');
const PurchaseEntry = require('./purchase-entry.model');
const Purchase = require('./purchase.model');
const { audit } = require('../../shared/audit');
const { contextOf } = require('../../shared/context');
const { asyncHandler, AppError } = require('../../shared/errors');
const { scopedBranch, assertBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { assertVendorVisible } = require('../vendors/vendors.service');

// ── Record Purchase ──────────────────────────────────────
exports.recordPurchase = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id);
  if (!part) throw new AppError('Part not found.', 404);
  assertBranch(req.user, part.branch);

  const { vendorId, qty, purchasePrice, sellingPrice, notes } = req.body;
  if (!vendorId) throw new AppError('Vendor is required.', 400);
  if (!qty || qty < 1) throw new AppError('Quantity must be at least 1.', 400);
  if (purchasePrice == null || purchasePrice < 0) throw new AppError('Purchase price is required.', 400);
  if (sellingPrice == null || sellingPrice < 0) throw new AppError('Selling price is required.', 400);

  const vendor = await Vendor.findById(vendorId);
  if (!vendor) throw new AppError('Vendor not found.', 404);
  assertVendorVisible(req.user, vendor);

  part.vendorBatches.push({
    vendorId: vendor._id,
    vendorName: vendor.name,
    purchasePrice,
    sellingPrice,
    stock: qty,
    purchasedAt: new Date(),
    isActive: true,
  });
  part.lastRestockedAt = new Date();
  part.lastModifiedBy = actorId(req.user);
  await part.save();

  const newBatch = part.vendorBatches[part.vendorBatches.length - 1];

  let paymentDueDate;
  if (vendor.paymentDueDays != null) {
    paymentDueDate = new Date();
    paymentDueDate.setDate(paymentDueDate.getDate() + vendor.paymentDueDays);
  }

  const entry = await PurchaseEntry.create({
    vendor: vendor._id,
    part: part._id,
    branch: part.branch,
    qty,
    purchasePrice,
    sellingPrice,
    batchId: newBatch._id,
    paymentDueDate,
    notes,
    createdBy: actorId(req.user),
  });

  await audit(contextOf(req), {
    action: 'RECORD_PURCHASE',
    targetModel: 'Part',
    targetId: part._id,
    meta: { vendorId, qty, sellingPrice },
  });
  res.status(201).json({
    success: true,
    message: `Stock updated. ${qty} units of ${part.partNumber} added from ${vendor.name}.`,
    part,
    purchaseEntry: entry,
  });
});

// ── Purchase History ─────────────────────────────────────
exports.getPurchases = asyncHandler(async (req, res) => {
  const entryFilter = {};
  const purchaseFilter = {};

  const branch = scopedBranch(req.user, req.query.branch);
  if (branch) {
    entryFilter.branch = branch;
    purchaseFilter.branch = branch;
  }
  if (req.query.vendor) {
    entryFilter.vendor = req.query.vendor;
    purchaseFilter.vendor = req.query.vendor;
  }
  if (req.query.part) {
    entryFilter.part = req.query.part;
    purchaseFilter['items.partId'] = req.query.part;
  }
  if (req.query.unpaid === 'true') {
    entryFilter.paymentPaid = false;
    purchaseFilter.paymentPaid = false;
  }

  const entries = await PurchaseEntry.find(entryFilter)
    .populate('vendor', 'name phone paymentDueDays')
    .populate('part', 'partNumber partName brand')
    .populate('branch', 'name code')
    .sort({ createdAt: -1 })
    .limit(parseInt(req.query.limit) || 100);

  const purchases = await Purchase.find(purchaseFilter)
    .populate('vendor', 'name phone paymentDueDays')
    .populate('branch', 'name code')
    .populate('items.partId', 'partNumber partName brand')
    .sort({ createdAt: -1 })
    .limit(parseInt(req.query.limit) || 100);

  res.json({ success: true, count: entries.length + purchases.length, entries, purchases });
});

exports.markPurchasePaid = asyncHandler(async (req, res) => {
  const entry = await PurchaseEntry.findById(req.params.id);
  if (entry) {
    assertBranch(req.user, entry.branch);
    entry.paymentPaid = true;
    entry.paymentPaidAt = new Date();
    await entry.save();
    await audit(contextOf(req), { action: 'MARK_PURCHASE_PAID', targetModel: 'PurchaseEntry', targetId: entry._id });
    return res.json({ success: true, message: 'Purchase marked as paid.', entry });
  }

  const purchase = await Purchase.findById(req.params.id);
  if (!purchase) throw new AppError('Purchase not found.', 404);
  assertBranch(req.user, purchase.branch);
  purchase.paymentPaid = true;
  purchase.paymentPaidAt = new Date();
  await purchase.save();
  await audit(contextOf(req), { action: 'MARK_PURCHASE_PAID', targetModel: 'Purchase', targetId: purchase._id });
  res.json({ success: true, message: 'Purchase marked as paid.', purchase });
});
// ── Create Bulk Purchase ─────────────────────────────────
exports.createPurchase = asyncHandler(async (req, res) => {
  const { vendorId, items, miscCost, totalCost, paymentDueDate, notes } = req.body;
  if (!vendorId) throw new AppError('Vendor is required.', 400);
  if (!Array.isArray(items) || items.length === 0) throw new AppError('At least one item is required.', 400);
  if (totalCost == null || totalCost < 0) throw new AppError('Total cost is required.', 400);

  const vendor = await Vendor.findById(vendorId);
  if (!vendor) throw new AppError('Vendor not found.', 404);

  const branchId = scopedBranch(req.user, req.body.branch || req.user.branch);
  if (!branchId) throw new AppError('Branch is required.', 400);

  const vendorAllowed = !vendor.branches?.length || vendor.branches.some((b) => b.toString() === branchId.toString());
  if (!vendorAllowed) throw new AppError('Vendor is not assigned to this branch.', 400);

  // Validate and process items
  const processedItems = [];
  for (const item of items) {
    if (!item.partId || !item.qty || item.qty < 1) continue;
    if (item.purchaseCost == null || item.purchaseCost < 0)
      throw new AppError('Purchase cost is required for each item.', 400);
    if (item.sellingPrice == null || item.sellingPrice < 0)
      throw new AppError('Selling price is required for each item.', 400);

    const part = await Part.findById(item.partId);
    if (!part) throw new AppError(`Part ${item.partId} not found.`, 404);
    if (part.branch.toString() !== branchId.toString())
      throw new AppError(`Part ${part.partNumber} is not in this branch.`, 400);

    processedItems.push({
      partId: item.partId,
      qty: item.qty,
      purchaseCost: item.purchaseCost,
      sellingPrice: item.sellingPrice,
    });
  }

  if (processedItems.length === 0) throw new AppError('No valid items to purchase.', 400);

  // Create the purchase record
  const purchase = await Purchase.create({
    vendor: vendorId,
    branch: branchId,
    items: processedItems,
    miscCost: miscCost || 0,
    totalCost,
    paymentDueDate: paymentDueDate ? new Date(paymentDueDate) : undefined,
    notes,
    createdBy: actorId(req.user),
  });

  // Add stock to parts
  for (const item of processedItems) {
    const part = await Part.findById(item.partId);
    part.vendorBatches.push({
      vendorId: vendor._id,
      vendorName: vendor.name,
      purchasePrice: item.purchaseCost,
      sellingPrice: item.sellingPrice,
      stock: item.qty,
      purchasedAt: new Date(),
      isActive: true,
    });
    part.lastRestockedAt = new Date();
    part.lastModifiedBy = actorId(req.user);
    await part.save();
  }

  await audit(contextOf(req), { action: 'CREATE_PURCHASE', targetModel: 'Purchase', targetId: purchase._id });
  res.status(201).json({ success: true, message: 'Purchase created and stock added.', purchase });
});
