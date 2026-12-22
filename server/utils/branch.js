// ── Branch isolation ─────────────────────────────
// Single source of truth. Only admin and superadmin may cross branches.
const { AppError } = require('../middleware/errorHandler');

const isGlobal = (user) => ['superadmin', 'admin'].includes(user?.role);

// The branch the user is locked to, or null for global roles
const ownBranch = (req) => {
  if (isGlobal(req.user)) return null;
  if (!req.user?.branch) throw new AppError('No branch assigned to this account.', 403);
  return req.user.branch;
};

// Branch to query or write: restricted users cannot override their own
const scopedBranch = (req, requested) => ownBranch(req) || requested;

// Guard for records loaded by ID
const assertBranch = (req, branch) => {
  const own = ownBranch(req);
  if (own && String(branch?._id || branch) !== String(own))
    throw new AppError('Access denied.', 403);
};

module.exports = { isGlobal, ownBranch, scopedBranch, assertBranch };
