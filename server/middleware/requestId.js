const { randomUUID } = require('node:crypto');

// The header can be sent by anyone, and ends up in logs and replies
const SAFE_ID = /^[\w:.-]{1,128}$/;

const requestId = (req, res, next) => {
  const given = req.headers['x-vercel-id'];
  req.id = given && SAFE_ID.test(given) ? given : randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
};

module.exports = { requestId };
