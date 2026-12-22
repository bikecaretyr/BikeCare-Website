const contextOf = (req) => ({ user: req.user, ip: req.ip, userAgent: req.headers['user-agent'], requestId: req.id });

module.exports = { contextOf };
