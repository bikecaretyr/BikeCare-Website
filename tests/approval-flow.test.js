const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, otherManager, gone;
before(async () => {
  t = await setup();
  const manager = (email, branch, extra = {}) =>
    t.model('User').create({ name: email, email, password: 'Password123', role: 'manager', branch, ...extra });
  otherManager = await manager('mgr-b@test.in', t.B._id);
  gone = await manager('mgr-off@test.in', t.A._id, { isActive: false });
});
after(() => t.teardown());

const inbox = (user) => t.model('Notification').countDocuments({ recipient: user._id });
const askDelete = (job, reason) => t.call(t.employee, 'DELETE', `/jobs/${job._id}`, { reason });
const badge = async (user) => (await t.call(user, 'GET', '/approvals/count')).body.count;

test('requests reach the admins and the managers of that branch only', async () => {
  const before = await Promise.all([t.admin, t.manager, otherManager, gone].map(inbox));
  assert.equal((await askDelete(await t.makeJob(t.A._id, 'N1'))).status, 202);
  const part = { partNumber: 'NEW1', partName: 'New', reason: 'r' };
  assert.equal((await t.call(t.employee, 'POST', '/parts', part)).status, 202);
  const after = await Promise.all([t.admin, t.manager, otherManager, gone].map(inbox));
  assert.deepEqual(
    after.map((count, i) => count - before[i]),
    [2, 2, 0, 0]
  );
});

test('a job can have only one deletion request waiting, even when asked twice at once', async () => {
  const job = await t.makeJob(t.A._id, 'N2');
  const results = await Promise.all([askDelete(job), askDelete(job)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [202, 409]);
  const [request] = await t.model('ApprovalRequest').find({ targetId: job._id });
  assert.equal((await t.call(t.manager, 'POST', `/approvals/${request._id}/review`, { action: 'reject' })).status, 200);
  assert.equal((await askDelete(job)).status, 202);
});

test('the badge counts a request until it is decided, not just until it is seen', async () => {
  const waiting = await badge(t.manager);
  assert.ok(waiting > 0);
  const { requests } = (await t.call(t.admin, 'GET', '/approvals')).body;
  assert.equal(await badge(t.manager), waiting);
  await t.call(t.manager, 'POST', `/approvals/${requests[0]._id}/review`, { action: 'reject' });
  assert.equal(await badge(t.manager), waiting - 1);
});
