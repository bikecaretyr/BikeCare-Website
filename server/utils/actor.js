// The superadmin lives in .env, not in MongoDB, so it has no ObjectId.
// Use this wherever a user reference is stored.
const actorId = (req) => (req.user.role === 'superadmin' ? null : req.user.id);

module.exports = { actorId };
