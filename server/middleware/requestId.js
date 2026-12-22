const { randomUUID } = require('node:crypto');

const requestId = (req, res, next) => {
  req.id = req.headers['x-vercel-id'] || randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
};

module.exports = { requestId };
