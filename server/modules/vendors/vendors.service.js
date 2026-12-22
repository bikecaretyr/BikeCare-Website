const { ownBranch } = require('../../shared/branch');
const { AppError } = require('../../shared/errors');

// Vendors with no branches are shared; otherwise the user's branch must be listed
const assertVendorVisible = (user, vendor) => {
  const own = ownBranch(user);
  if (own && vendor.branches?.length && !vendor.branches.some((b) => String(b._id || b) === String(own)))
    throw new AppError('Access denied.', 403);
};

module.exports = { assertVendorVisible };
