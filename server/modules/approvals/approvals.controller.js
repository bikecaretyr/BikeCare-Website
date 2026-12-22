const approvals = require('./approvals.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

const sendList = (res, requests) => res.json({ success: true, count: requests.length, requests });

exports.getRequests = asyncHandler(async (req, res) => {
  sendList(res, await approvals.listRequests(contextOf(req), req.query));
});

exports.getMyRequests = asyncHandler(async (req, res) => {
  sendList(res, await approvals.listOwnRequests(contextOf(req), req.query));
});

exports.getRequest = asyncHandler(async (req, res) => {
  res.json({ success: true, request: await approvals.getRequest(contextOf(req), req.params.id) });
});

exports.getPendingCount = asyncHandler(async (req, res) => {
  res.json({ success: true, count: await approvals.countUnseen(contextOf(req), req.query) });
});

exports.reviewRequest = asyncHandler(async (req, res) => {
  const status = await approvals.reviewRequest(contextOf(req), req.params.id, req.body);
  res.json({ success: true, message: `Request ${status.toLowerCase()} successfully.` });
});
