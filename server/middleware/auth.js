const User = require('../modules/users/user.model');
const { verifyAccessToken, verifySuperAdminToken } = require('../shared/jwt');
const { AppError, asyncHandler } = require('../shared/errors');

const ROLES = {
  staff: ['superadmin', 'admin', 'manager', 'employee'],
  managers: ['superadmin', 'admin', 'manager'],
  admins: ['superadmin', 'admin'],
};

// Which secret signed the token decides what it may be. A staff token never makes a superadmin
const decodeToken = (token) => {
  try {
    try {
      const staff = verifyAccessToken(token);
      if (staff.role === 'superadmin') throw new AppError('Invalid token.', 401);
      return { ...staff, isSuperAdmin: false };
    } catch (err) {
      if (err.isOperational) throw err;
      return { ...verifySuperAdminToken(token), isSuperAdmin: true };
    }
  } catch (err) {
    const expired = err.name === 'TokenExpiredError';
    throw new AppError(expired ? 'Session expired. Please refresh.' : 'Invalid token.', 401);
  }
};

// Require a valid JWT
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') && header.split(' ')[1];
  if (!token) throw new AppError('Not authenticated. Please log in.', 401);
  const decoded = decodeToken(token);

  // The superadmin has no database record
  if (decoded.isSuperAdmin) {
    req.user = { id: 'superadmin', role: 'superadmin', name: 'Super Admin' };
    return next();
  }

  const user = await User.findById(decoded.id).select('+passwordChangedAt');
  if (!user) throw new AppError('User no longer exists.', 401);
  // 401, not 403: the session is over, and the website signs out on it
  if (!user.isActive) throw new AppError('Account is deactivated.', 401);
  if (user.changedPasswordAfter(decoded.iat)) throw new AppError('Password changed. Please log in again.', 401);

  req.user = user;
  next();
});

const superAdminOnly = (req, res, next) => {
  if (req.user?.role !== 'superadmin') return next(new AppError('Access restricted to Super Admin.', 403));
  next();
};

const authorize =
  (...roles) =>
  (req, res, next) => {
    if (req.user?.role === 'superadmin' || roles.includes(req.user?.role)) return next();
    next(new AppError(`Role '${req.user?.role}' is not authorized for this action.`, 403));
  };

// Employees and managers can only reach their own branch
const branchScope = (req, res, next) => {
  if (req.user?.role === 'superadmin' || req.user?.role === 'admin') return next();
  if (!req.user?.branch) return next(new AppError('No branch assigned to this account.', 403));
  req.branchFilter = req.user.branch;
  next();
};

module.exports = { ROLES, protect, superAdminOnly, authorize, branchScope };
