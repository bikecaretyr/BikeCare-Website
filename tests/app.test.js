const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

const get = (route, headers) => fetch(`${t.url}${route}`, { headers });

const assertError = async (res, status) => {
  const body = await res.json();
  assert.equal(res.status, status, body.message);
  assert.equal(body.success, false);
  assert.ok(body.requestId);
  assert.equal(res.headers.get('x-request-id'), body.requestId);
  return body;
};

test('errors carry the request ID, and API answers are not cached', async () => {
  const res = await get('/api/jobs');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  await assertError(res, 401);
  const forwarded = await get('/api/jobs', { 'x-vercel-id': 'bom1::abc' });
  assert.equal((await assertError(forwarded, 401)).requestId, 'bom1::abc');
});

test('database validation errors stay client errors', async () => {
  const res = await t.call(t.admin, 'GET', '/jobs/not-an-id');
  assert.equal(res.status, 400);
  assert.ok(res.body.requestId);
});

test('unknown API paths are 404', async () => {
  const body = await assertError(await get('/api/nothing'), 404);
  assert.equal(body.message, 'Route /api/nothing not found.');
});

test('health reports the region and database', async () => {
  const res = await get('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok', region: 'local', db: 'connected' });
});

test('an unknown origin is refused with 403', async () => {
  await assertError(await get('/api/public/branches', { Origin: 'https://evil.example' }), 403);
  const allowed = await get('/api/public/branches', { Origin: 'http://localhost:5173' });
  assert.equal(allowed.status, 200);
});

test('the public branch list has open branches only, without GST or internal details', async () => {
  await t.A.updateOne({ gst: { number: '33AAAAA0000A1Z5' }, email: 'a@test.in' });
  await t.B.updateOne({ isActive: false });
  const { branches } = await (await get('/api/public/branches?activeOnly=false')).json();
  await t.B.updateOne({ isActive: true });
  assert.deepEqual(
    branches.map((branch) => branch.name),
    ['A']
  );
  for (const hidden of ['gst', 'email', 'code', 'isActive', 'createdAt'])
    assert.equal(hidden in branches[0], false, hidden);
});

const login = (email, password) =>
  fetch(`${t.url}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

test('repeated failed logins are limited per account, successful ones are not counted', async () => {
  for (let i = 0; i < 12; i += 1) assert.equal((await login('admin@test.in', 'Password123')).status, 200);
  for (let i = 0; i < 10; i += 1) assert.equal((await login('nobody@test.in', 'wrong')).status, 401);
  const blocked = await assertError(await login('Nobody@test.in', 'wrong'), 429);
  assert.equal(blocked.message, 'Too many login attempts. Please wait 15 minutes.');
  assert.equal((await login('manager@test.in', 'Password123')).status, 200);
});

const runEntry = (env) =>
  spawnSync(process.execPath, ['-e', "if (typeof require('./index').handle !== 'function') process.exit(2)"], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, MONGO_URI: 'mongodb://127.0.0.1:1/unused', ...env },
    encoding: 'utf8',
    timeout: 20000,
  });

test('the Vercel entry exports the app without listening', () => {
  const run = runEntry({});
  assert.equal(run.status, 0, run.stderr);
});

test('the Vercel entry names a missing required setting', () => {
  const run = runEntry({ MONGO_URI: '' });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /Missing required environment variables: MONGO_URI/);
});
