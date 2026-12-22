// Runs once, when the database volume is first created.
// The credentials come from .env through docker-compose.yml.
const { MONGO_APP_USER, MONGO_APP_PASS, MONGO_DB } = process.env;
if (!MONGO_APP_USER || !MONGO_APP_PASS || !MONGO_DB) {
  throw new Error('Set MONGO_APP_USER, MONGO_APP_PASS and MONGO_DB in .env');
}

db = db.getSiblingDB(MONGO_DB);
db.createUser({
  user: MONGO_APP_USER,
  pwd: MONGO_APP_PASS,
  roles: [{ role: 'readWrite', db: MONGO_DB }],
});
