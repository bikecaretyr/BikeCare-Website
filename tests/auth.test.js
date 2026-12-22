const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

const post = async (route, body, headers = {}) => {
  const res = await fetch(`${t.url}/api/auth/${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json(), cookie: res.headers.get('set-cookie') };
};

const signIn = async (user) => {
  const res = await post('login', { email: user.email, password: 'Password123' });
  assert.equal(res.status, 200);
  return { Cookie: res.cookie.split(';')[0], Authorization: `Bearer ${res.body.accessToken}` };
};

const configureSuperAdmin = (values) => {
  for (const name of ['SUPERADMIN_USERNAME', 'SUPERADMIN_PASSWORD', 'SUPERADMIN_SECRET_KEY']) {
    if (values[name] === undefined) delete process.env[name];
    else process.env[name] = values[name];
  }
};

const CONFIGURED = { SUPERADMIN_USERNAME: 'root', SUPERADMIN_PASSWORD: 'secret', SUPERADMIN_SECRET_KEY: 'test-super' };

test('superadmin login is refused unless it is fully configured', async () => {
  for (const missing of Object.keys(CONFIGURED)) {
    configureSuperAdmin({ ...CONFIGURED, [missing]: undefined });
    const res = await post('superadmin', { username: 'root', password: 'secret' });
    assert.equal(res.status, 401, missing);
  }
  configureSuperAdmin({});
  assert.equal((await post('superadmin', {})).status, 401);
});

test('superadmin login accepts only the configured credentials', async () => {
  configureSuperAdmin(CONFIGURED);
  const ok = await post('superadmin', { username: 'root', password: 'secret' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.role, 'superadmin');
  for (const body of [{}, { username: 'root', password: 'wrong' }, { username: 'x', password: 'secret' }]) {
    assert.equal((await post('superadmin', body)).status, 401);
  }
  assert.equal((await post('superadmin', { username: ['root'], password: 5 })).status, 401);
});

test('staff login rejects values that are not text', async () => {
  for (const body of [{}, { email: 5, password: 'Password123' }, { email: t.admin.email, password: 12345678 }]) {
    assert.equal((await post('login', body)).status, 400, JSON.stringify(body));
  }
  assert.equal((await post('login', { email: { a: 'b' }, password: ['x'] })).status, 400);
});

test('password change rejects values that are not text', async () => {
  const session = await signIn(t.employee);
  const res = await fetch(`${t.url}/api/auth/password`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...session },
    body: JSON.stringify({ currentPassword: 1, newPassword: 123456789 }),
  });
  assert.equal(res.status, 400);
});

test('a password change keeps this session, and a reset ends it', async () => {
  const session = await signIn(t.employee);
  const res = await fetch(`${t.url}/api/auth/password`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...session },
    body: JSON.stringify({ currentPassword: 'Password123', newPassword: 'Password456' }),
  });
  assert.equal(res.status, 200);
  const renewed = { Cookie: res.headers.get('set-cookie').split(';')[0] };
  assert.equal((await post('refresh', {}, renewed)).status, 200);

  const reset = await t.call(t.admin, 'POST', `/users/${t.employee._id}/reset-password`, {
    newPassword: 'Password789',
  });
  assert.equal(reset.status, 200);
  assert.equal((await post('refresh', {}, renewed)).status, 401);
});

test('refresh stops working for a deactivated user', async () => {
  const session = await signIn(t.manager);
  assert.equal((await post('refresh', {}, session)).status, 200);
  await t.model('User').updateOne({ _id: t.manager._id }, { isActive: false });
  const res = await post('refresh', {}, session);
  assert.equal(res.status, 403);
  assert.match(res.cookie, /bms_refresh=;/);
});

// The website keeps a session unless the answer is 401 or 403, so a bad token must not look like a server fault
test('a refresh token that cannot be read is refused with 401', async () => {
  const res = await post('refresh', {}, 'bms_refresh=not-a-token');
  assert.equal(res.status, 401);
});

test('logout ends the refresh session', async () => {
  const session = await signIn(t.admin);
  assert.equal((await post('logout', {}, session)).status, 200);
  assert.equal((await post('refresh', {}, session)).status, 401);
});
