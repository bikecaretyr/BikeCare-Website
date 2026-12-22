const AuditLog = require('./audit.model');
const User = require('../users/user.model');
const { pageParams, searchFilter, pageOf } = require('../../shared/paginate');

const USER_ID = /^[a-f\d]{24}$/i;

const filterOf = ({ actor, action, severity, search }) => {
  const exact = {};
  if (actor) exact.actor = actor;
  if (severity) exact.severity = severity;
  return {
    $and: [exact, searchFilter(action, ['action']), searchFilter(search, ['action', 'actor', 'targetModel'])],
  };
};

const withActorNames = async (logs) => {
  const ids = [...new Set(logs.map((log) => log.actor).filter((actor) => USER_ID.test(actor)))];
  const users = await User.find({ _id: { $in: ids } }).select('name');
  const names = new Map(users.map((user) => [user.id, user.name]));
  return logs.map((log) => (names.has(log.actor) ? { ...log, actorName: names.get(log.actor) } : log));
};

const listLogs = async (query) => {
  const params = pageParams(query);
  const filter = filterOf(query);
  const [total, logs] = await Promise.all([
    AuditLog.countDocuments(filter),
    AuditLog.find(filter).sort({ createdAt: -1, _id: -1 }).skip(params.skip).limit(params.limit).lean(),
  ]);
  return { ...pageOf(params, total, logs), logs: await withActorNames(logs) };
};

module.exports = { listLogs };
