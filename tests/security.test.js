const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { setup } = require('./helpers');
const { env } = require('../server/config/env');
const { assertSecrets } = require('../server/config/secrets');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

const login = async (email, password) => {
  const res = await fetch(`${t.url}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return { status: res.status, body: await res.json(), cookie: res.headers.get('set-cookie') };
};
const account = (email, extra = {}) =>
  t.model('User').create({ name: 'n', email, password: 'Password123', branch: t.A._id, ...extra });

test('a token signed with the staff secret never makes a superadmin', async () => {
  const forged = jwt.sign({ id: 'superadmin', role: 'superadmin' }, process.env.JWT_SECRET, {
    issuer: 'bms.balajimotor.in',
  });
  const res = await fetch(`${t.url}/api/superadmin/audit`, { headers: { Authorization: `Bearer ${forged}` } });
  assert.equal(res.status, 401);
});

test('every failed sign-in looks the same, locked or not', async () => {
  const user = await account('lock@test.in');
  const failures = [await login('nobody@test.in', 'Password123'), await login(user.email, 'wrong-password')];
  await user.updateOne({ lockUntil: Date.now() + 60_000 });
  failures.push(await login(user.email, 'Password123'), await login(user.email, 'wrong-password'));
  for (const res of failures) assert.deepEqual([res.status, res.body.message], [401, failures[0].body.message]);
});

test('only the right password learns that an account is deactivated', async () => {
  const user = await account('off@test.in', { isActive: false });
  assert.equal((await login(user.email, 'wrong-password')).status, 401);
  assert.equal((await login(user.email, 'Password123')).status, 403);
});

test('the stored refresh token is not the one in the cookie', async () => {
  const user = await account('hash@test.in');
  const { cookie } = await login(user.email, 'Password123');
  const { refreshToken } = await t.model('User').findById(user._id).select('+refreshToken');
  assert.match(refreshToken, /^[0-9a-f]{64}$/);
  assert.doesNotMatch(cookie, new RegExp(refreshToken));
});

test('a password saved in escaped form still signs in and is then stored as typed', async () => {
  const user = await account('old@test.in');
  await user.updateOne({ password: await bcrypt.hash('ab&lt;cdefgh', 4) });
  assert.equal((await login(user.email, 'ab<cdefgh')).status, 200);
  const { password } = await t.model('User').findById(user._id).select('+password');
  assert.equal(await bcrypt.compare('ab<cdefgh', password), true);
});

test('published and over-long passwords are refused', async () => {
  for (const password of ['Admin@1234', 'password', 'x'.repeat(73)]) {
    const body = { name: 'n', email: 'weak@test.in', password, role: 'employee', branch: t.A._id };
    assert.equal((await t.call(t.admin, 'POST', '/users', body)).status, 400, password);
  }
});

test('example and repeated secrets stop the server', () => {
  const good = { JWT_SECRET: 'a'.repeat(32), JWT_REFRESH_SECRET: 'b'.repeat(32) };
  assert.doesNotThrow(() => assertSecrets(good));
  assert.throws(() => assertSecrets({ ...good, COOKIE_SECRET: 'change_this_cookie' }), /COOKIE_SECRET/);
  assert.throws(() => assertSecrets({ ...good, JWT_REFRESH_SECRET: good.JWT_SECRET }), /differ/);
});

test('an unnamed environment is treated as live, without localhost origins', () => {
  const before = process.env.NODE_ENV;
  delete process.env.NODE_ENV;
  assert.equal(env.isProduction, true);
  assert.equal(env.clientOrigins.includes('http://localhost:5173'), false);
  process.env.NODE_ENV = before;
});

const get = (url, headers) => fetch(`${t.url}/api${url}`, { headers });

test('made-up sign-in headers share one allowance, real users have their own', async () => {
  const first = Number((await get('/nothing', { Authorization: 'Bearer one' })).headers.get('ratelimit-remaining'));
  const second = Number((await get('/nothing', { Authorization: 'Bearer two' })).headers.get('ratelimit-remaining'));
  assert.equal(second, first - 1);
});

test('a map link must be https, and hidden services stay hidden', async () => {
  const update = (googleMapsUrl) => t.call(t.admin, 'PATCH', `/branches/${t.A._id}`, { googleMapsUrl });
  assert.equal((await update('javascript:alert(1)')).status, 400);
  assert.equal((await update('https://maps.app.goo.gl/x')).status, 200);
  assert.equal((await update('')).status, 200);

  await t.model('Service').create({ name: 'Hidden', isActive: false });
  const { services } = await (await get('/public/services?activeOnly=false')).json();
  assert.equal(services.length, 0);
});

test('a caller cannot choose a request ID that breaks the logs', async () => {
  const res = await get('/public/services', { 'x-vercel-id': 'a b<script>' });
  assert.match(res.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
});
