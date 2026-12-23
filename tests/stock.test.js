const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

let n = 0;
const newPart = (stock = 10) => t.makePart(t.A._id, `P${++n}`, stock);
const stockOf = async (part) => (await t.model('Part').findById(part._id)).totalStock;
const spare = (part, qty) => ({ partId: part._id, vendorBatchId: part.vendorBatches[0]._id, qty });
const createJob = async (spares, extra = {}) => {
  const res = await t.call(t.admin, 'POST', '/jobs', {
    branch: t.A._id,
    vehicleNumber: 'V',
    brand: 'x',
    mechanic: 'm',
    sparesUsed: spares,
    ...extra,
  });
  assert.equal(res.status, 201, res.body.message);
  return res.body.job._id;
};
const update = (id, body) => t.call(t.admin, 'PATCH', `/jobs/${id}`, body);

test('deleting a job returns its spare parts', async () => {
  const part = await newPart();
  const id = await createJob([spare(part, 4)]);
  assert.equal(await stockOf(part), 6);
  await t.call(t.admin, 'DELETE', `/jobs/${id}`);
  assert.equal(await stockOf(part), 10);
});

test('approving a delete request returns the spare parts', async () => {
  const part = await newPart();
  const id = await createJob([spare(part, 4)]);
  await t.call(t.employee, 'DELETE', `/jobs/${id}`, {});
  const request = await t.model('ApprovalRequest').findOne({ targetId: id });
  const res = await t.call(t.manager, 'POST', `/approvals/${request._id}/review`, { action: 'approve' });
  assert.equal(res.status, 200);
  assert.equal(await stockOf(part), 10);
});

test('cancelling returns stock once and reopening takes it again', async () => {
  const part = await newPart();
  const id = await createJob([spare(part, 4)]);
  // the client resends the spares together with the new status
  await update(id, { status: 'Cancelled', sparesUsed: [spare(part, 4)] });
  assert.equal(await stockOf(part), 10);
  await update(id, { workDone: 'note', sparesUsed: [spare(part, 4)] });
  assert.equal(await stockOf(part), 10);
  await update(id, { status: 'Received' });
  assert.equal(await stockOf(part), 6);
  await update(id, { status: 'Cancelled' });
  await t.call(t.admin, 'DELETE', `/jobs/${id}`);
  assert.equal(await stockOf(part), 10);
});

test('a job cannot be reopened when the stock is gone', async () => {
  const part = await newPart(5);
  const id = await createJob([spare(part, 5)]);
  await update(id, { status: 'Cancelled' });
  await createJob([spare(part, 3)]);
  const res = await update(id, { status: 'Received' });
  assert.equal(res.status, 400);
  assert.equal(await stockOf(part), 2);
  assert.equal((await t.model('JobCard').findById(id)).status, 'Cancelled');
});

test('editing quantities adjusts stock', async () => {
  const [a, b] = [await newPart(), await newPart()];
  const id = await createJob([spare(a, 2)]);
  await update(id, { sparesUsed: [spare(a, 5), spare(b, 1)] });
  assert.deepEqual([await stockOf(a), await stockOf(b)], [5, 9]);
  await update(id, { sparesUsed: [spare(b, 1)] });
  assert.deepEqual([await stockOf(a), await stockOf(b)], [10, 9]);
});

test('a failed change moves no stock', async () => {
  const [a, b] = [await newPart(), await newPart(1)];
  const id = await createJob([]);
  const short = await update(id, { sparesUsed: [spare(a, 2), spare(b, 2)] });
  assert.equal(short.status, 400);
  const invalid = await update(id, { status: 'Nope', sparesUsed: [spare(a, 2)] });
  assert.equal(invalid.status, 400);
  assert.deepEqual([await stockOf(a), await stockOf(b)], [10, 1]);
});

test('a job cancelled before this change is not restocked by editing it', async () => {
  const part = await newPart();
  const old = await t.makeJob(t.A._id, 'OLD', {
    status: 'Cancelled',
    sparesUsed: [{ ...spare(part, 3), sellingPrice: 2 }],
  });
  await update(old._id, { workDone: 'note' });
  assert.equal(await stockOf(part), 10);
});
