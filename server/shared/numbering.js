// The only source of document numbers. A counter moves inside the caller's transaction,
// so a rolled back document leaves no gap.
const Counter = require('./counter.model');

const MAX_RETRIES = 5;

const nextSequence = async (key) => {
  const counter = await Counter.findByIdAndUpdate(key, { $inc: { seq: 1 } }, { returnDocument: 'after', upsert: true });
  return counter.seq;
};

const pad = (sequence) => String(sequence).padStart(4, '0');
const dateStamp = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');

// Indian financial year (April to March) in IST, e.g. "26-27"
const financialYear = (date = new Date()) => {
  const ist = new Date(date.getTime() + 330 * 60 * 1000);
  const start = ist.getUTCMonth() >= 3 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1;
  return `${String(start).slice(2)}-${String(start + 1).slice(2)}`;
};

// GST allows at most 16 characters. A series is keyed by the printed prefix,
// so branches whose codes shorten alike never repeat a number.
const taxPrefix = (branchCode, date) => {
  const code = branchCode
    .replace(/[^A-Z0-9]/gi, '')
    .slice(0, 4)
    .toUpperCase();
  return `${code || 'INV'}/${financialYear(date)}`;
};

const nextJobNumber = async (code, branchId) =>
  `JC-${code}-${dateStamp()}-${pad(await nextSequence(`branch_${branchId}`))}`;

const nextSaleNumber = async (code, branchId) =>
  `CS-${code}-${dateStamp()}-${pad(await nextSequence(`sale_${branchId}`))}`;

const nextBookingRef = async () => `BK-${dateStamp()}-${pad(await nextSequence('booking'))}`;

const nextInvoiceNumber = async (code, date) => {
  const prefix = taxPrefix(code, date);
  return `${prefix}/${pad(await nextSequence(`invoice_${prefix}`))}`;
};

const nextCreditNoteNumber = async (code, date) => {
  const prefix = taxPrefix(code, date);
  return `${prefix}/C${pad(await nextSequence(`credit_${prefix}`))}`;
};

// For numbers that may clash with ones issued before their counter existed
const createWithRetry = async (create, field) => {
  for (let retry = 0; ; retry += 1) {
    try {
      return await create();
    } catch (err) {
      if (retry === MAX_RETRIES || err.code !== 11000 || !err.keyPattern?.[field]) throw err;
    }
  }
};

module.exports = {
  financialYear,
  nextJobNumber,
  nextSaleNumber,
  nextBookingRef,
  nextInvoiceNumber,
  nextCreditNoteNumber,
  createWithRetry,
};
