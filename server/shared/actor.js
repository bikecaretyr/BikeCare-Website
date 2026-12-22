// The superadmin lives in .env, not in MongoDB, so it has no ObjectId
const actorId = (user) => (user.role === 'superadmin' ? null : user.id);

module.exports = { actorId };
