// Refuses secrets that would let someone else sign their own tokens
const TOKEN_SECRETS = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'SUPERADMIN_SECRET_KEY'];
const CHECKED = [...TOKEN_SECRETS, 'COOKIE_SECRET', 'SUPERADMIN_PASSWORD'];
const MIN_LENGTH = 32;

const assertSecrets = (values, warn = console.warn) => {
  const example = CHECKED.filter((name) => values[name]?.startsWith('change_this'));
  if (example.length) throw new Error(`Replace the example value of: ${example.join(', ')}`);

  const set = TOKEN_SECRETS.map((name) => values[name]).filter(Boolean);
  if (new Set(set).size < set.length) throw new Error(`${TOKEN_SECRETS.join(', ')} must all differ.`);

  const short = TOKEN_SECRETS.filter((name) => values[name] && values[name].length < MIN_LENGTH);
  if (short.length) warn(`Use at least ${MIN_LENGTH} random characters for: ${short.join(', ')}`);
};

module.exports = { assertSecrets };
