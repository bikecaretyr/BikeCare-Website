const User = require('./user.model');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { scopedBranch } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');

const PROTECTED_ROLES = ['admin', 'superadmin'];
// The superadmin itself lives in the server environment, never in the database
const BRANCH_ROLES = ['manager', 'employee'];
const assignableRoles = (actor) => (actor.role === 'superadmin' ? ['admin', ...BRANCH_ROLES] : BRANCH_ROLES);

const assertAssignable = (actor, role) => {
  if (!assignableRoles(actor).includes(role)) throw new AppError(`Cannot assign role '${role}'.`, 403);
};

// Only the superadmin may manage admin accounts
const isOffLimits = (actor, target) => actor.role !== 'superadmin' && PROTECTED_ROLES.includes(target.role);

const isSelf = (actor, target) => target.id === String(actor.id);

const isValidPassword = (password) => typeof password === 'string' && password.length >= 8;

const findUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

const auditUser = (ctx, action, user, severity, meta) =>
  audit(ctx, { action, targetModel: 'User', targetId: user._id, severity, meta });

const createEmployee = async (ctx, { name, email, password, role, branch, phone }) => {
  if (!name || !email || !password) throw new AppError('Name, email and password are required.', 400);
  if (!isValidPassword(password)) throw new AppError('Password must be at least 8 characters.', 400);

  assertAssignable(ctx.user, role);
  if (role === 'manager' && !branch) throw new AppError('Manager must be assigned to a branch.', 400);

  const user = await User.create({
    name,
    email,
    password,
    role,
    branch: branch || null,
    phone: phone || undefined,
    createdBy: actorId(ctx.user),
  });
  await auditUser(ctx, 'CREATE_USER', user, 'medium', { name, email, role });
  return { id: user._id, name: user.name, email: user.email, role: user.role, branch: user.branch };
};

const listEmployees = async (ctx, query) => {
  const filter = {};
  const branch = scopedBranch(ctx.user, query.branch);
  if (branch) filter.branch = branch;
  if (query.role) filter.role = query.role;
  return User.find(filter).populate('branch', 'name code').select('-refreshToken').sort({ createdAt: -1, _id: -1 });
};

const getEmployee = async (ctx, id) => {
  const user = await User.findById(id).populate('branch', 'name code').select('-refreshToken');
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

const updateEmployee = async (ctx, id, { name, phone, branch, isActive, role }) => {
  const user = await findUser(id);
  if (isOffLimits(ctx.user, user) && !isSelf(ctx.user, user)) throw new AppError('Cannot update admin.', 403);
  // The edit form always sends the role, changed or not
  const newRole = role && role !== user.role ? role : null;
  if (newRole && ctx.user.role !== 'superadmin') throw new AppError('Only the superadmin can change a role.', 403);
  if (newRole) assertAssignable(ctx.user, newRole);

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone || undefined;
  if (branch !== undefined) user.branch = branch;
  if (isActive !== undefined) user.isActive = isActive;
  if (!user.isActive) user.refreshToken = null;
  if (newRole) user.role = newRole;

  await user.save({ validateModifiedOnly: true });
  await auditUser(ctx, 'UPDATE_USER', user, 'low');
  return user;
};

const setActive = async (ctx, id, isActive, { action, severity, refusal }) => {
  const user = await findUser(id);
  if (isOffLimits(ctx.user, user)) throw new AppError(refusal, 403);
  user.isActive = isActive;
  if (!isActive) user.refreshToken = null;
  await user.save({ validateBeforeSave: false });
  await auditUser(ctx, action, user, severity);
};

const DEACTIVATION = { action: 'DEACTIVATE_USER', severity: 'high' };

const deactivateEmployee = (ctx, id) =>
  setActive(ctx, id, false, { ...DEACTIVATION, refusal: 'Cannot deactivate admin.' });

// Deleting only deactivates, so records keep their author
const deleteEmployee = (ctx, id) => setActive(ctx, id, false, { ...DEACTIVATION, refusal: 'Cannot delete admin.' });

const activateEmployee = (ctx, id) =>
  setActive(ctx, id, true, { action: 'ACTIVATE_USER', severity: 'medium', refusal: 'Cannot activate admin.' });

const resetPassword = async (ctx, id, { newPassword }) => {
  if (!isValidPassword(newPassword)) throw new AppError('Password must be at least 8 characters.', 400);
  const user = await findUser(id);
  // Your own password is changed with the current one, under Profile
  if (isSelf(ctx.user, user)) throw new AppError('Change your own password from your profile.', 400);
  if (isOffLimits(ctx.user, user)) {
    throw new AppError('Cannot reset an admin password.', 403);
  }
  user.password = newPassword;
  user.refreshToken = null; // signs the account out everywhere
  await user.save();
  await auditUser(ctx, 'ADMIN_RESET_PASSWORD', user, 'high');
};

module.exports = {
  createEmployee,
  listEmployees,
  getEmployee,
  updateEmployee,
  deactivateEmployee,
  deleteEmployee,
  activateEmployee,
  resetPassword,
};
