const AuditLog = require('../modules/audit/audit.model');
const { afterCommit } = require('./transaction');
const logger = require('./logger');

const audit = (ctx, { action, targetModel, targetId, meta, branch, severity = 'low' }) =>
  afterCommit(async () => {
    try {
      await AuditLog.create({
        actor: ctx.user?.id?.toString() || 'system',
        actorRole: ctx.user?.role,
        action,
        targetModel,
        targetId: targetId?.toString(),
        meta,
        ipAddress: ctx.ip,
        userAgent: ctx.userAgent,
        branch,
        severity,
      });
    } catch (err) {
      logger.error(`Audit log failed: ${err.message} [${ctx.requestId}]`);
    }
  });

module.exports = { audit };
