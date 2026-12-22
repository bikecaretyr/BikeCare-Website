const { test, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

const request = async (method, url, body) => {
  const res = await t.call(t.employee, method, url, body);
  assert.equal(res.status, 202, res.body.message);
  return t.model('ApprovalRequest').findOne().sort({ _id: -1 });
};
const approve = (id) => t.call(t.manager, 'POST', `/approvals/${id}/review`, { action: 'approve' });
const statusOf = async (id) => (await t.model('ApprovalRequest').findById(id)).status;

test('an approved part edit applies every editable field and keeps stock', async () => {
  const part = await t.makePart(t.A._id, 'OLD');
  const { _id } = await request('PATCH', `/parts/${part._id}`, {
    partNumber: 'renamed',
    partName: 'New name',
    minStock: 2,
  });
  assert.equal((await approve(_id)).status, 200);
  const saved = await t.model('Part').findById(part._id);
  assert.deepEqual(
    [saved.partNumber, saved.partName, saved.minStock, saved.totalStock],
    ['RENAMED', 'New name', 2, 10]
  );
});

test('an approved new part is created, even with symbols in its name', async () => {
  const { _id } = await request('POST', '/parts', { partNumber: 'br-1', partName: 'Brake shoe (rear' });
  assert.equal((await approve(_id)).status, 200);
  assert.ok(await t.model('Part').findOne({ partNumber: 'BR-1', branch: t.A._id }));
});

test('a request that cannot be applied stays Pending', async () => {
  await t.makePart(t.A._id, 'TAKEN');
  const added = await request('POST', '/parts', { partNumber: 'taken', partName: 'n' });
  assert.equal((await approve(added._id)).status, 409);
  assert.equal(await statusOf(added._id), 'Pending');

  const other = await t.makePart(t.A._id, 'OTHER');
  const edited = await request('PATCH', `/parts/${other._id}`, { partNumber: 'TAKEN' });
  assert.equal((await approve(edited._id)).status, 409);
  assert.equal(await statusOf(edited._id), 'Pending');
});

test('an approved job edit recalculates the total', async () => {
  const job = await t.makeJob(t.A._id, 'AAA', { labourCharge: 100 });
  const { _id } = await t.model('ApprovalRequest').create({
    type: 'job_edit',
    requestedBy: t.employee._id,
    branch: t.A._id,
    targetModel: 'JobCard',
    targetId: job._id,
    requestedData: { labourCharge: 250 },
  });
  assert.equal((await approve(_id)).status, 200);
  assert.equal((await t.model('JobCard').findById(job._id)).totalAmount, 250);
});

const directRequest = (type, targetModel, targetId, extra = {}) =>
  t.model('ApprovalRequest').create({
    type,
    targetModel,
    targetId,
    requestedBy: t.employee._id,
    branch: t.A._id,
    ...extra,
  });
const review = (user, id, action = 'approve') => t.call(user, 'POST', `/approvals/${id}/review`, { action });
const jobWithSpare = async (partNumber) => {
  const part = await t.makePart(t.A._id, partNumber);
  const sparesUsed = [{ partId: part._id, vendorBatchId: part.vendorBatches[0]._id, qty: 3 }];
  return { part, job: await t.makeJob(t.A._id, partNumber, { sparesUsed }) };
};
const stockOf = async (part) => (await t.model('Part').findById(part._id)).totalStock;

test('two simultaneous reviews: one wins and the change is applied once', async () => {
  const { part, job } = await jobWithSpare('TWICE');
  const { _id } = await directRequest('job_delete', 'JobCard', job._id);
  const results = await Promise.all([review(t.manager, _id), review(t.admin, _id)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  assert.equal(await stockOf(part), 13);
  assert.equal(await t.model('JobCard').exists({ _id: job._id }), null);
});

test('a failure part way through applying changes nothing', async () => {
  const { part, job } = await jobWithSpare('ROLLBACK');
  const { _id } = await directRequest('job_delete', 'JobCard', job._id);
  const remove = mock.method(t.model('JobCard').prototype, 'deleteOne', async () => {
    throw new Error('delete failed');
  });
  const res = await review(t.manager, _id);
  remove.mock.restore();
  assert.equal(res.status, 500);
  assert.equal(await stockOf(part), 10);
  assert.ok(await t.model('JobCard').exists({ _id: job._id }));
  assert.equal(await statusOf(_id), 'Pending');
  assert.equal(await t.model('Notification').exists({ relatedId: String(_id) }), null);
});

test('rejecting, and approving a credit request, change only the request', async () => {
  const part = await t.makePart(t.A._id, 'KEPT');
  const rejected = await directRequest('part_delete', 'Part', part._id);
  const { status, body } = await review(t.manager, rejected._id, 'reject');
  assert.deepEqual([status, body.message], [200, 'Request rejected successfully.']);
  const credit = await directRequest('credit_collect', 'JobCard', t.A._id);
  assert.equal((await review('superadmin', credit._id)).status, 200);
  assert.deepEqual([await statusOf(rejected._id), await statusOf(credit._id)], ['Rejected', 'Approved']);
  assert.equal((await t.model('Part').findById(part._id)).isActive, true);
  assert.equal((await review(t.manager, credit._id, 'toString')).status, 400);
});

test('requests are limited by role and branch', async () => {
  await t.model('ApprovalRequest').deleteMany();
  const own = await directRequest('credit_collect', 'JobCard', t.A._id);
  const other = await directRequest('credit_collect', 'JobCard', t.B._id, { branch: t.B._id });
  const get = (user, url) => t.call(user, 'GET', url);
  const ids = async (user, query = '') => (await get(user, `/approvals${query}`)).body.requests.map((r) => r._id);

  assert.equal((await get('superadmin', '/approvals/count')).body.count, 2);
  assert.deepEqual(await ids(t.manager, `?branch=${t.B._id}`), [String(own._id)]);
  // Opening the list decides nothing
  assert.equal((await get('superadmin', '/approvals/count')).body.count, 2);
  assert.deepEqual(await ids(t.admin, `?branch=${t.B._id}`), [String(other._id)]);
  assert.equal((await ids('superadmin')).length, 2);
  assert.equal((await get('superadmin', `/approvals/${other._id}`)).status, 200);
  await t.model('ApprovalRequest').updateOne({ _id: own._id }, { status: 'Rejected' });
  assert.deepEqual(await ids(t.manager), []);
  assert.deepEqual(await ids(t.manager, '?status=All'), [String(own._id)]);
  await t.model('ApprovalRequest').updateOne({ _id: own._id }, { status: 'Pending' });
  assert.equal((await get('superadmin', '/approvals/my')).body.count, 0);
  assert.equal((await get(t.employee, '/approvals/my')).body.count, 2);
  assert.equal((await get(t.manager, `/approvals/${other._id}`)).status, 403);
  assert.equal((await review(t.manager, other._id)).status, 403);
  assert.equal((await get(t.employee, '/approvals')).status, 403);
  assert.equal((await get(t.employee, '/approvals/count')).status, 403);
  assert.equal((await review(t.employee, own._id)).status, 403);
});
