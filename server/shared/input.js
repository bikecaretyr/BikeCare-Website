// Reading single values a client sends, which may be of any type
const text = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');

const toNumber = (value) => {
  const isNumeric = typeof value === 'number' || (typeof value === 'string' && value.trim() !== '');
  return isNumeric ? Number(value) : NaN;
};

module.exports = { text, toNumber };
