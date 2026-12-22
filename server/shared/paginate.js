const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

const pageParams = (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT));
  return { page, limit, skip: (page - 1) * limit };
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const searchFilter = (search, fields) => {
  const text = typeof search === 'string' ? search.trim() : '';
  if (!text) return {};
  const pattern = new RegExp(escapeRegex(text), 'i');
  return { $or: fields.map((field) => ({ [field]: pattern })) };
};

const pageOf = ({ page, limit }, total, rows) => ({
  count: rows.length,
  total,
  page,
  pages: Math.ceil(total / limit),
});

module.exports = { pageParams, searchFilter, pageOf };
