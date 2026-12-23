const test = require('node:test');
const assert = require('node:assert/strict');
const { seedPasswords } = require('../scripts/seed-passwords');

const GOOD = 'a-long-private-password';

test('seeding refuses a missing, short, published or example admin password', () => {
  for (const ADMIN_PASSWORD of [undefined, '', 'short', 'Admin@1234', 'change_this_admin_password_in_production'])
    assert.throws(() => seedPasswords({ ADMIN_PASSWORD }), /ADMIN_PASSWORD/);
});

test('the demo employee is created only with a password of its own', () => {
  assert.deepEqual(seedPasswords({ ADMIN_PASSWORD: GOOD }), { admin: GOOD, demoEmployee: null });
  assert.throws(
    () => seedPasswords({ ADMIN_PASSWORD: GOOD, DEMO_EMPLOYEE_PASSWORD: 'Employee@1234' }),
    /DEMO_EMPLOYEE_PASSWORD/
  );
  assert.equal(seedPasswords({ ADMIN_PASSWORD: GOOD, DEMO_EMPLOYEE_PASSWORD: GOOD }).demoEmployee, GOOD);
});
