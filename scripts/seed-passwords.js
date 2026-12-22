// These were published in this repository, so they protect nothing
const PUBLISHED = ['admin@1234', 'employee@1234'];
const MIN_LENGTH = 8;

const problemWith = (password) => {
  if (!password) return 'is not set';
  if (password.length < MIN_LENGTH) return `must be at least ${MIN_LENGTH} characters`;
  if (PUBLISHED.includes(password.toLowerCase())) return 'is a published default, choose another';
  if (password.toLowerCase().startsWith('change_this')) return 'still has the example value';
  return null;
};

const check = (name, password) => {
  const problem = problemWith(password);
  if (problem) throw new Error(`${name} ${problem}. Set it in .env before seeding.`);
  return password;
};

/** The passwords to create accounts with. The demo employee is optional, the admin is not */
const seedPasswords = ({ ADMIN_PASSWORD, DEMO_EMPLOYEE_PASSWORD }) => ({
  admin: check('ADMIN_PASSWORD', ADMIN_PASSWORD),
  demoEmployee: DEMO_EMPLOYEE_PASSWORD ? check('DEMO_EMPLOYEE_PASSWORD', DEMO_EMPLOYEE_PASSWORD) : null,
});

module.exports = { seedPasswords };
