const purchases = require('./purchases.service');
const history = require('./purchase-history.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.recordPurchase = asyncHandler(async (req, res) => {
  const { part, vendor, purchaseEntry } = await purchases.recordPurchase(contextOf(req), req.params.id, req.body);
  res.status(201).json({
    success: true,
    message: `Stock updated. ${purchaseEntry.qty} units of ${part.partNumber} added from ${vendor.name}.`,
    part,
    purchaseEntry,
  });
});

exports.getPurchases = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await history.listPurchases(contextOf(req), req.query)) });
});

exports.markPurchasePaid = asyncHandler(async (req, res) => {
  const purchase = await purchases.markPaid(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Purchase marked as paid.', purchase });
});

exports.createPurchase = asyncHandler(async (req, res) => {
  const purchase = await purchases.createPurchase(contextOf(req), req.body);
  res.status(201).json({ success: true, message: 'Purchase created and stock added.', purchase });
});
