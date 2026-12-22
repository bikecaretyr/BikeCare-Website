const sales = require('./sales.service');
const returns = require('./returns.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.createSale = asyncHandler(async (req, res) => {
  const sale = await sales.createSale(contextOf(req), req.body);
  res.status(201).json({ success: true, message: `Sale ${sale.saleNo} created.`, sale });
});

exports.listSales = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await sales.listSales(contextOf(req), req.query)) });
});

exports.getSale = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await sales.getSale(contextOf(req), req.params.id)) });
});

exports.addPayment = asyncHandler(async (req, res) => {
  const sale = await sales.addPayment(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'Payment collected.', sale });
});

exports.returnItems = asyncHandler(async (req, res) => {
  const result = await returns.returnItems(contextOf(req), req.params.id, req.body);
  res.status(201).json({ success: true, message: `Return recorded: ${result.creditNote.number}.`, ...result });
});
