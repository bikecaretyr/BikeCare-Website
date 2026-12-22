const audit = require('./audit.service');
const { asyncHandler } = require('../../shared/errors');

exports.getAuditLogs = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await audit.listLogs(req.query)) });
});
