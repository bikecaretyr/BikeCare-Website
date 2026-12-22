const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => { t = await setup(); });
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
  const { _id } = await request('PATCH', `/parts/${part._id}`, { partNumber: 'renamed', partName: 'New name', minStock: 2 });
  assert.equal((await approve(_id)).status, 200);
  const saved = await t.model('Part').findById(part._id);
  assert.deepEqual([saved.partNumber, saved.partName, saved.minStock, saved.totalStock], ['RENAMED', 'New name', 2, 10]);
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
  const { _id } = await t.model('ApprovalRequest').create({ type: 'job_edit', requestedBy: t.employee._id, branch: t.A._id, targetModel: 'JobCard', targetId: job._id, requestedData: { labourCharge: 250 } });
  assert.equal((await approve(_id)).status, 200);
  assert.equal((await t.model('JobCard').findById(job._id)).totalAmount, 250);
});
