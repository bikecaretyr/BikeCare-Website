const branches = require('./branches.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.getBranches = asyncHandler(async (req, res) => {
  const list = await branches.listBranches(req.query);
  res.json({ success: true, count: list.length, branches: list });
});

exports.getPublicBranches = asyncHandler(async (req, res) => {
  const list = await branches.listPublicBranches();
  res.json({ success: true, count: list.length, branches: list });
});

exports.getBranch = asyncHandler(async (req, res) => {
  res.json({ success: true, branch: await branches.getBranch(req.params.id) });
});

exports.createBranch = asyncHandler(async (req, res) => {
  const branch = await branches.createBranch(contextOf(req), req.body);
  res.status(201).json({ success: true, message: 'Branch created.', branch });
});

exports.updateBranch = asyncHandler(async (req, res) => {
  const branch = await branches.updateBranch(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'Branch updated.', branch });
});

exports.updateGst = asyncHandler(async (req, res) => {
  const branch = await branches.updateGst(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: 'GST details saved.', branch });
});

exports.deactivateBranch = asyncHandler(async (req, res) => {
  await branches.setActive(contextOf(req), req.params.id, false);
  res.json({ success: true, message: 'Branch deactivated.' });
});

exports.activateBranch = asyncHandler(async (req, res) => {
  await branches.setActive(contextOf(req), req.params.id, true);
  res.json({ success: true, message: 'Branch activated.' });
});

exports.deleteBranch = asyncHandler(async (req, res) => {
  await branches.deleteBranch(contextOf(req), req.params.id);
  res.json({ success: true, message: 'Branch permanently deleted.' });
});
