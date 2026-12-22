const { passwordProblem } = require('../server/shared/password');

const check = (name, password) => {
  let problem = password ? passwordProblem(password) : 'is not set';
  if (!problem && password.toLowerCase().startsWith('change_this')) problem = 'still has the example value';
  if (problem) throw new Error(`${name} ${problem}. Set it in .env before seeding.`);
  return password;
};

/** The passwords to create accounts with. The demo employee is optional, the admin is not */
const seedPasswords = ({ ADMIN_PASSWORD, DEMO_EMPLOYEE_PASSWORD }) => ({
  admin: check('ADMIN_PASSWORD', ADMIN_PASSWORD),
  demoEmployee: DEMO_EMPLOYEE_PASSWORD ? check('DEMO_EMPLOYEE_PASSWORD', DEMO_EMPLOYEE_PASSWORD) : null,
});

module.exports = { seedPasswords };
