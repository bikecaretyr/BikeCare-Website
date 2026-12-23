// The single source of branch isolation: only admin and superadmin may cross branches
const mongoose = require('mongoose');
const { AppError } = require('./errors');

// The branch details printed on a document; a tax bill also needs the GST registration
const CONTACT_FIELDS = 'name code address phone whatsapp';
const BILL_FIELDS = `${CONTACT_FIELDS} email gst`;

const isGlobal = (user) => ['superadmin', 'admin'].includes(user?.role);

// The branch the user is locked to, or null for global roles
const ownBranch = (user) => {
  if (isGlobal(user)) return null;
  if (!user?.branch) throw new AppError('No branch assigned to this account.', 403);
  return user.branch;
};

// Branch to query or write: restricted users cannot override their own
const scopedBranch = (user, requested) => ownBranch(user) || requested;

// Guard for records loaded by ID
const assertBranch = (user, branch) => {
  const own = ownBranch(user);
  if (own && String(branch?._id || branch) !== String(own)) throw new AppError('Access denied.', 403);
};

// The same limit for aggregate(), which does not cast strings to IDs
const branchMatch = (user, requested) => {
  const branch = scopedBranch(user, requested);
  if (!branch) return {};
  if (!mongoose.isObjectIdOrHexString(branch)) throw new AppError('Invalid branch.', 400);
  return { branch: new mongoose.Types.ObjectId(String(branch)) };
};

module.exports = { CONTACT_FIELDS, BILL_FIELDS, isGlobal, ownBranch, scopedBranch, assertBranch, branchMatch };
