// Rules for new passwords. bcrypt ignores everything after 72 bytes.
const MIN_LENGTH = 8;
const MAX_BYTES = 72;
// Published in this repository or first on every guessing list
const PUBLISHED = ['admin@1234', 'employee@1234', 'password', 'password1', '12345678', '123456789'];

const passwordProblem = (password) => {
  if (typeof password !== 'string' || password.length < MIN_LENGTH) return `must be at least ${MIN_LENGTH} characters`;
  if (Buffer.byteLength(password) > MAX_BYTES) return `must be at most ${MAX_BYTES} characters`;
  if (PUBLISHED.includes(password.toLowerCase())) return 'is a published default, choose another';
  return null;
};

module.exports = { passwordProblem };
