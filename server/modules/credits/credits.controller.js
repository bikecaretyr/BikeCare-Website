const credits = require('./credits.service');
const { contextOf } = require('../../shared/context');
const { asyncHandler } = require('../../shared/errors');

exports.listCredits = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await credits.listCredits(contextOf(req), req.query)) });
});
