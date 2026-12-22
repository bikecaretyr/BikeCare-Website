const Counter = require('../models/Counter');

// Indian financial year (April to March) in IST, e.g. "26-27"
const financialYear = (date = new Date()) => {
  const ist = new Date(date.getTime() + 330 * 60 * 1000);
  const start = ist.getUTCMonth() >= 3 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1;
  return `${String(start).slice(2)}-${String(start + 1).slice(2)}`;
};

// GST allows at most 16 characters: CODE(4)/YY-YY/NNNNN. The series is keyed by
// the printed prefix, so branches whose codes shorten alike never repeat a number.
const nextInvoiceNumber = async (branchCode, date) => {
  const prefix = `${branchCode.replace(/[^A-Z0-9]/gi, '').slice(0, 4).toUpperCase() || 'INV'}/${financialYear(date)}`;
  const counter = await Counter.findByIdAndUpdate(`invoice_${prefix}`, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return `${prefix}/${String(counter.seq).padStart(4, '0')}`;
};

module.exports = { financialYear, nextInvoiceNumber };
