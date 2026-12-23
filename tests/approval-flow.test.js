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

const ask = (type, target, targetModel) =>
  t.model('ApprovalRequest').create({
    type,
    requestedBy: t.employee._id,
    branch: t.A._id,
    targetModel,
    targetId: target._id,
  });
const outcomes = async (...requests) => {
  const stored = await Promise.all(requests.map((r) => t.model('ApprovalRequest').findById(r._id)));
  return stored.map((r) => [r.status, r.reviewNote || '']);
};
const approve = (request) => t.call(t.admin, 'POST', `/approvals/${request._id}/review`, { action: 'approve' });

const GONE_JOB = [
  ['Approved', ''],
  ['Rejected', 'The job was deleted'],
];

test('deleting a job closes the requests waiting on it and tells who asked', async () => {
  const job = await t.makeJob(t.A._id, 'N9');
  const removal = await ask('job_delete', job, 'JobCard');
  const edit = await ask('job_edit', job, 'JobCard');
  const other = await ask('job_edit', await t.makeJob(t.A._id, 'N10'), 'JobCard');
  const waiting = await badge(t.manager);
  const told = await inbox(t.employee);

  assert.equal((await t.call(t.manager, 'DELETE', `/jobs/${job._id}`)).status, 200);
  assert.deepEqual(await outcomes(removal, edit, other), [...GONE_JOB, ['Pending', '']]);
  assert.equal(await badge(t.manager), waiting - 2);
  assert.equal(await inbox(t.employee), told + 2);
});

test('approving a deletion closes the other requests on the job', async () => {
  const job = await t.makeJob(t.A._id, 'N11');
  const removal = await ask('job_delete', job, 'JobCard');
  const edit = await ask('job_edit', job, 'JobCard');
  assert.equal((await approve(removal)).status, 200);
  assert.deepEqual(await outcomes(removal, edit), GONE_JOB);
});

test('removing a part closes its requests, directly or by approval', async () => {
  const removed = [
    ['Approved', ''],
    ['Rejected', 'The part was removed'],
  ];
  const first = await t.makePart(t.A._id, 'GONE1');
  const asked = [await ask('part_delete', first, 'Part'), await ask('part_edit', first, 'Part')];
  assert.equal((await t.call(t.manager, 'DELETE', `/parts/${first._id}`)).status, 200);
  assert.deepEqual(await outcomes(...asked), removed);

  const second = await t.makePart(t.A._id, 'GONE2');
  const next = [await ask('part_delete', second, 'Part'), await ask('part_edit', second, 'Part')];
  assert.equal((await approve(next[0])).status, 200);
  assert.deepEqual(await outcomes(...next), removed);
  const part = await t.model('Part').findById(second._id);
  assert.deepEqual([part.isActive, String(part.lastModifiedBy)], [false, String(t.admin._id)]);
});

test('an edit that makes a part inactive closes its requests; other edits close nothing', async () => {
  const part = await t.makePart(t.A._id, 'GONE3');
  const asked = [await ask('part_delete', part, 'Part'), await ask('part_edit', part, 'Part')];
  const told = await inbox(t.employee);
  const edit = (body) => t.call(t.manager, 'PATCH', `/parts/${part._id}`, body);

  assert.equal((await edit({ partName: 'renamed', isActive: true })).status, 200);
  assert.deepEqual(await outcomes(...asked), [
    ['Pending', ''],
    ['Pending', ''],
  ]);
  assert.equal((await edit({ isActive: false })).status, 200);
  assert.deepEqual(await outcomes(...asked), [
    ['Approved', ''],
    ['Rejected', 'The part was removed'],
  ]);
  assert.equal(await inbox(t.employee), told + 2);
});
