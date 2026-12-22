const Branch = require('./branch.model');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { assertBranch } = require('../../shared/branch');
const { pick } = require('../../shared/pick');

// gst has its own call, and isActive the activate and deactivate calls
const FIELDS = [
  'name',
  'code',
  'address',
  'phone',
  'phoneType',
  'whatsapp',
  'email',
  'googleMapsUrl',
  'workingHours',
  'services',
];
const GST_FIELDS = ['number', 'partsHsn', 'labourSac', 'partsRate', 'labourRate'];

const found = (branch) => {
  if (!branch) throw new AppError('Branch not found.', 404);
  return branch;
};

const auditBranch = (ctx, action, branch, severity) =>
  audit(ctx, { action, targetModel: 'Branch', targetId: branch._id, severity });

const listBranches = (query) => {
  const filter = query.activeOnly === 'true' ? { isActive: true } : {};
  return Branch.find(filter).sort({ name: 1 });
};

// Public: only what the website shows, so no GST details and no closed branches
const PUBLIC_FIELDS = 'name address phone whatsapp googleMapsUrl workingHours';
const listPublicBranches = () => Branch.find({ isActive: true }).select(PUBLIC_FIELDS).sort({ name: 1 });

const getBranch = async (id) => found(await Branch.findById(id));

const createBranch = async (ctx, input) => {
  const branch = await Branch.create(pick(input, FIELDS));
  await auditBranch(ctx, 'CREATE_BRANCH', branch, 'medium');
  return branch;
};

const updateBranch = async (ctx, id, input) => {
  const options = { returnDocument: 'after', runValidators: true };
  const branch = found(await Branch.findByIdAndUpdate(id, pick(input, FIELDS), options));
  await auditBranch(ctx, 'UPDATE_BRANCH', branch);
  return branch;
};

// Open to managers, for their own branch
const updateGst = async (ctx, id, input) => {
  const branch = await getBranch(id);
  assertBranch(ctx.user, branch._id);
  for (const [field, value] of Object.entries(pick(input, GST_FIELDS))) branch.set(`gst.${field}`, value);
  await branch.validate(GST_FIELDS.map((field) => `gst.${field}`));
  await branch.save({ validateBeforeSave: false }); // older branches may hold other invalid fields
  await audit(ctx, {
    action: 'UPDATE_GST',
    targetModel: 'Branch',
    targetId: branch._id,
    branch: branch._id,
    severity: 'medium',
  });
  return branch;
};

const setActive = async (ctx, id, isActive) => {
  const branch = found(await Branch.findByIdAndUpdate(id, { isActive }, { returnDocument: 'after' }));
  if (isActive) await auditBranch(ctx, 'ACTIVATE_BRANCH', branch, 'medium');
  else await auditBranch(ctx, 'DEACTIVATE_BRANCH', branch, 'high');
};

const deleteBranch = async (ctx, id) => {
  const branch = found(await Branch.findByIdAndDelete(id));
  await auditBranch(ctx, 'DELETE_BRANCH', branch, 'high');
};

module.exports = {
  listBranches,
  listPublicBranches,
  getBranch,
  createBranch,
  updateBranch,
  updateGst,
  setActive,
  deleteBranch,
};
