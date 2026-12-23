const inventory = require('./inventory.service');
const { partFor } = require('../../shared/costs');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

const pending = (res, message) => res.status(202).json({ success: true, message });

exports.getParts = asyncHandler(async (req, res) => {
  const page = await inventory.listParts(contextOf(req), req.query);
  res.json({ success: true, ...page, parts: page.parts.map((part) => partFor(req.user, part)) });
});

exports.getPart = asyncHandler(async (req, res) => {
  const part = await inventory.getPart(contextOf(req), req.params.id);
  res.json({ success: true, part: partFor(req.user, part) });
});

exports.createPart = asyncHandler(async (req, res) => {
  const { part, request } = await inventory.createPart(contextOf(req), req.body);
  if (request) return pending(res, 'Part request submitted for approval.');
  res.status(201).json({ success: true, message: 'Part created. Use Record Purchase to add vendor stock.', part });
});

exports.updatePart = asyncHandler(async (req, res) => {
  const { part, request } = await inventory.updatePart(contextOf(req), req.params.id, req.body);
  if (request) return pending(res, 'Edit request submitted for admin approval.');
  res.json({ success: true, message: 'Part updated.', part });
});

exports.deactivateBatch = asyncHandler(async (req, res) => {
  const part = await inventory.deactivateBatch(contextOf(req), req.params.id, req.params.batchId);
  res.json({ success: true, message: 'Batch deactivated.', part });
});

exports.deletePart = asyncHandler(async (req, res) => {
  const { request } = await inventory.deletePart(contextOf(req), req.params.id, req.body);
  if (request) return pending(res, 'Delete request submitted for admin approval.');
  res.json({ success: true, message: 'Part removed from inventory.' });
});
