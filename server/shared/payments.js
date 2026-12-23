// How money can be received. "Credit" is money owed, never a way of paying
const { AppError } = require('./errors');
const { text, toNumber } = require('./input');
const { roundMoney } = require('./money');

const PAYMENT_MODES = ['Cash', 'UPI', 'Card'];
// What a job can be marked with
const JOB_PAYMENT_MODES = [...PAYMENT_MODES, 'Credit'];

// A payment a client sends, for a job or a sale
const parsePayment = (input) => {
  const amount = roundMoney(toNumber(input?.amount));
  if (!(amount > 0 && Number.isFinite(amount))) throw new AppError('Valid payment amount required.', 400);
  if (!PAYMENT_MODES.includes(input.mode)) throw new AppError('Valid collection mode required.', 400);
  return { amount, mode: input.mode, note: text(input.note) || undefined };
};

module.exports = { PAYMENT_MODES, JOB_PAYMENT_MODES, parsePayment };
