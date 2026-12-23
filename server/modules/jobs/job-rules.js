// What an employee may set on a job. Money is for managers and admins.
const { AppError } = require('../../shared/errors');

const PRICING_FIELDS = ['labourCharge', 'waterWash', 'discount', 'extraItems', 'paymentMode'];
const PROGRESS_FIELDS = ['status', 'workDone', 'engineOil'];
const CLOSED = ['Delivered', 'Cancelled'];
const MONEY_AUDITED = ['labourCharge', 'waterWash', 'discount', 'totalAmount', 'paymentMode'];

const assertStatus = (status) => {
  if (CLOSED.includes(status)) throw new AppError('Employees may update jobs until Ready only.', 403);
};

/** The fields a new job is created from: an employee's charges are left out */
const creationFields = (user, fields) => {
  if (user.role !== 'employee') return fields;
  assertStatus(fields.status);
  return Object.fromEntries(Object.entries(fields).filter(([field]) => !PRICING_FIELDS.includes(field)));
};

/** Refuses, rather than ignores, an employee's change to anything but the progress of an open job */
const assertMayChange = (user, job, changes) => {
  if (user.role !== 'employee') return;
  if (CLOSED.includes(job.status)) throw new AppError(`Only a manager can change a ${job.status} job.`, 403);
  const refused = Object.keys(changes).filter((field) => !PROGRESS_FIELDS.includes(field));
  if (refused.length) throw new AppError(`Only a manager can change: ${refused.join(', ')}.`, 403);
  assertStatus(changes.status);
};

/** The money fields an edit changed, with their old and new values, for the audit log */
const moneyValues = (job) => Object.fromEntries(MONEY_AUDITED.map((field) => [field, job[field]]));
const moneyChanges = (before, job) =>
  Object.fromEntries(
    MONEY_AUDITED.filter((field) => before[field] !== job[field]).map((field) => [
      field,
      { from: before[field], to: job[field] },
    ])
  );

module.exports = { creationFields, assertMayChange, moneyValues, moneyChanges };
