// Checks and cleans what clients send to the sales endpoints
const { AppError } = require('../../shared/errors');
const { text, toNumber } = require('../../shared/input');
const { roundMoney } = require('../../shared/money');

const CUSTOMER_PHONE = /^[6-9]\d{9}$/;

const toPrice = (value, label) => {
  const amount = toNumber(value);
  if (!Number.isFinite(amount) || amount < 0) throw new AppError(`${label} must be a number of 0 or more.`, 400);
  return roundMoney(amount);
};

const parseLine = (item) => {
  if (!item?.partId || !item.vendorBatchId) throw new AppError('Each item needs a part and a vendor batch.', 400);
  const qty = toNumber(item.qty);
  if (!Number.isInteger(qty) || qty < 1) throw new AppError('Quantity must be a whole number of at least 1.', 400);
  const sellingPrice = item.sellingPrice === undefined ? undefined : toPrice(item.sellingPrice, 'Price');
  return { partId: text(item.partId), vendorBatchId: text(item.vendorBatchId), qty, sellingPrice };
};

const parseLines = (items) => {
  if (!Array.isArray(items) || !items.length) throw new AppError('Add at least one item.', 400);
  return items.map(parseLine);
};

const parseCustomer = (input) => {
  const customerPhone = text(input.customerPhone);
  if (customerPhone && !CUSTOMER_PHONE.test(customerPhone))
    throw new AppError('Enter a valid 10-digit phone number.', 400);
  return {
    customerName: text(input.customerName) || undefined,
    customerPhone: customerPhone || undefined,
    customerGstin: text(input.customerGstin) || undefined,
  };
};

module.exports = { toPrice, parseLines, parseCustomer };
