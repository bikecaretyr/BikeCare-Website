const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, otherAdmin, rootUser;
before(async () => {
  t = await setup();
  const make = (role, email) => t.model('User').create({ name: email, email, password: 'Password123', role });
  otherAdmin = await make('admin', 'other@test.in');
  rootUser = await make('superadmin', 'root@test.in');
});
after(() => t.teardown());

const assertNoSecrets = (body) => assert.doesNotMatch(JSON.stringify(body), /"(password|refreshToken)"/);
const newUser = (email, extra = {}) => ({ name: 'n', email, password: 'Password123', role: 'employee', ...extra });

test('responses never carry the password or refresh token', async () => {
  await t.model('User').updateOne({ _id: t.employee._id }, { refreshToken: 'token' });
  const id = t.employee._id;
  const calls = [
    ['POST', '/users', newUser('a@test.in')],
    ['GET', '/users'],
    ['GET', `/users/${id}`],
    ['PATCH', `/users/${id}`, { name: 'renamed', password: 'Changed123' }],
  ];
  for (const [method, url, body] of calls) {
    const res = await t.call(t.admin, method, url, body);
    assert.ok(res.status < 300, url);
    assertNoSecrets(res.body);
  }
  const stored = await t.model('User').findById(id).select('+password');
  assert.ok(await stored.comparePassword('Password123'), 'update must not change the password');
});

test('only allowed fields are stored', async () => {
  const extra = { isActive: false, loginAttempts: 9, createdBy: otherAdmin._id };
  const res = await t.call(t.admin, 'POST', '/users', newUser('b@test.in', extra));
  const stored = await t.model('User').findById(res.body.user.id);
  assert.equal(stored.isActive, true);
  assert.equal(stored.loginAttempts, 0);
  assert.equal(String(stored.createdBy), String(t.admin._id));
});

test('an empty phone means no phone', async () => {
  const res = await t.call(t.admin, 'POST', '/users', newUser('c@test.in', { phone: '' }));
  assert.equal(res.status, 201);
  const url = `/users/${res.body.user.id}`;
  assert.equal((await t.call(t.admin, 'PATCH', url, { phone: '9876543210' })).body.user.phone, '9876543210');
  const cleared = await t.call(t.admin, 'PATCH', url, { phone: '' });
  assert.equal(cleared.status, 200);
  assert.equal(cleared.body.user.phone, undefined);
});

test('an admin cannot touch another admin or superadmin account', async () => {
  for (const target of [otherAdmin, rootUser]) {
    const url = `/users/${target._id}`;
    const attempts = [
      ['PATCH', url, { name: 'x', isActive: false }],
      ['PATCH', `${url}/deactivate`],
      ['PATCH', `${url}/activate`],
      ['DELETE', url],
      ['POST', `${url}/reset-password`, { newPassword: 'Hijacked123' }],
    ];
    for (const [method, route, body] of attempts) {
      assert.equal((await t.call(t.admin, method, route, body)).status, 403, `${method} ${route}`);
    }
    const stored = await t.model('User').findById(target._id).select('+password');
    assert.equal(stored.name, target.name);
    assert.equal(stored.isActive, true);
    assert.ok(await stored.comparePassword('Password123'));
  }
});

test('admins manage themselves as before, and the superadmin manages admins', async () => {
  const self = `/users/${t.admin._id}`;
  assert.equal((await t.call(t.admin, 'PATCH', self, { name: 'me', role: 'admin' })).status, 200);
  assert.equal((await t.call(t.admin, 'PATCH', `${self}/deactivate`)).status, 403);

  const url = `/users/${otherAdmin._id}`;
  assert.equal((await t.call('superadmin', 'PATCH', `/superadmin${url}`, { name: 'x' })).status, 200);
  assert.equal(
    (await t.call('superadmin', 'POST', `${url}/reset-password`, { newPassword: 'Newpass123' })).status,
    200
  );
  assert.equal((await t.call('superadmin', 'PATCH', `${url}/deactivate`)).status, 200);
  const created = await t.call('superadmin', 'POST', '/superadmin/users', newUser('d@test.in', { role: 'admin' }));
  assert.equal(created.status, 201);
  assertNoSecrets((await t.call('superadmin', 'GET', '/superadmin/users')).body);

  // One's own password needs the current one, under Profile
  const reset = await t.call(t.admin, 'POST', `${self}/reset-password`, { newPassword: 'Newpass123' });
  assert.equal(reset.status, 400);
});

test('only the superadmin changes roles, and never to superadmin', async () => {
  const url = `/users/${t.employee._id}`;
  const roleOf = async () => (await t.model('User').findById(t.employee._id)).role;
  assert.equal((await t.call(t.admin, 'PATCH', url, { role: 'manager' })).status, 403);
  assert.equal((await t.call('superadmin', 'PATCH', `/superadmin${url}`, { role: 'superadmin' })).status, 403);
  assert.equal(await roleOf(), 'employee');
  assert.equal((await t.call('superadmin', 'PATCH', `/superadmin${url}`, { role: 'manager' })).status, 200);
  assert.equal(await roleOf(), 'manager');
  await t.model('User').updateOne({ _id: t.employee._id }, { role: 'employee' });
});

test('an update checks only what it changes', async () => {
  const url = `/users/${t.employee._id}`;
  await t.model('User').updateOne({ _id: t.employee._id }, { phone: 'old' });
  assert.equal((await t.call(t.admin, 'PATCH', url, { name: 'n' })).status, 200);
  assert.equal((await t.call(t.admin, 'PATCH', url, { phone: '123' })).status, 400);
});

test('managers see their own branch and staff below admin cannot manage users', async () => {
  const outsider = await t.model('User').create(newUser('e@test.in', { branch: t.B._id }));
  const list = await t.call(t.manager, 'GET', `/users?branch=${t.B._id}`);
  assert.ok(list.body.users.every((user) => user.branch._id === String(t.A._id)));
  for (const user of [t.manager, t.employee]) {
    assert.equal((await t.call(user, 'PATCH', `/users/${outsider._id}`, { name: 'x' })).status, 403);
    assert.equal((await t.call(user, 'POST', '/users', newUser('f@test.in'))).status, 403);
    assert.equal((await t.call(user, 'GET', '/superadmin/users')).status, 403);
  }
  assert.equal((await t.call(t.employee, 'GET', '/users')).status, 403);
});
