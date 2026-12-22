const AuditLog = require('./audit.model');
const { asyncHandler } = require('../../shared/errors');

exports.getAuditLogs = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.actor) filter.actor = req.query.actor;
  if (req.query.action) filter.action = new RegExp(req.query.action, 'i');
  if (req.query.severity) filter.severity = req.query.severity;

  const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, count: logs.length, logs });
});
