const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, pA, pB, jA, jB, booking, purchase, approval, vendorA, vendorB;

before(async () => {
  t = await setup();
  const Vendor = t.model('Vendor');
  vendorA = await Vendor.create({ name: 'vA', branches: [t.A._id] });
  vendorB = await Vendor.create({ name: 'vB', branches: [t.B._id] });
  pA = await t.makePart(t.A._id, 'PA');
  pB = await t.makePart(t.B._id, 'PB');
  jA = await t.makeJob(t.A._id, 'AAA');
  jB = await t.makeJob(t.B._id, 'BBB');
  booking = await t
    .model('Booking')
    .create({ branch: t.B._id, customerName: 'c', customerPhone: '9876543210', preferredDate: new Date() });
  purchase = await t.model('Purchase').create({ vendor: t.shared._id, branch: t.B._id, totalCost: 1 });
  approval = await t.model('ApprovalRequest').create({
    type: 'job_delete',
    requestedBy: t.employee._id,
    branch: t.B._id,
    targetModel: 'JobCard',
    targetId: jB._id,
  });
});
after(() => t.teardown());

const onlyBranchA = (rows) =>
  rows.length > 0 && rows.every((r) => String(r.branch?._id || r.branch) === String(t.A._id));
const spare = (part, qty = 1) => ({ partId: part._id, vendorBatchId: part.vendorBatches[0]._id, qty });

test("?branch= cannot override a manager's branch", async () => {
  await t.makePart(t.A._id, 'PA2');
  for (const [url, key] of [
    ['/jobs', 'jobs'],
    ['/parts', 'parts'],
    ['/users', 'users'],
  ]) {
    const res = await t.call(t.manager, 'GET', `${url}?branch=${t.B._id}`);
    assert.equal(res.status, 200, url);
    assert.ok(onlyBranchA(res.body[key]), url);
  }
  for (const [url, key] of [
    ['/bookings', 'bookings'],
    ['/purchases', 'purchases'],
  ]) {
    const res = await t.call(t.manager, 'GET', `${url}?branch=${t.B._id}`);
    assert.deepEqual(res.body[key], [], url);
  }
  const revenue = await t.call(t.manager, 'GET', `/reports/revenue?branch=${t.B._id}`);
  assert.equal(revenue.body.totals.totalJobs, 1);
});

test("another branch's records cannot be read or changed", async () => {
  const line = { qty: 1, purchasePrice: 1, sellingPrice: 1 };
  const attempts = [
    ['GET', `/parts/${pB._id}`],
    ['PATCH', `/parts/${pB._id}`, { partName: 'x' }],
    ['POST', `/parts/${pB._id}/purchase`, { vendorId: t.shared._id, ...line }],
    ['PATCH', `/parts/${pB._id}/batches/${pB.vendorBatches[0]._id}/deactivate`, {}],
    ['DELETE', `/parts/${pB._id}`, {}],
    ['GET', `/jobs/${jB._id}`],
    ['PATCH', `/jobs/${jB._id}`, { workDone: 'x' }],
    ['PATCH', `/bookings/${booking._id}`, { status: 'Confirmed' }],
    ['POST', `/bookings/${booking._id}/convert`, {}],
    ['PATCH', `/purchases/${purchase._id}/paid`, {}],
    ['GET', `/approvals/${approval._id}`],
    ['POST', `/approvals/${approval._id}/review`, { action: 'approve' }],
  ];
  for (const [method, url, body] of attempts) {
    const res = await t.call(t.manager, method, url, body);
    assert.equal(res.status, 403, `${method} ${url}`);
  }
});

test('spare parts from another branch are rejected without moving stock', async () => {
  const attempts = [
    ['POST', '/jobs', { vehicleNumber: 'N', brand: 'x', mechanic: 'm', sparesUsed: [spare(pB)] }],
    ['POST', `/jobs/${jA._id}/spares`, { sparesUsed: [spare(pB)] }],
    ['PATCH', `/jobs/${jA._id}`, { sparesUsed: [spare(pB)] }],
  ];
  for (const [method, url, body] of attempts) {
    const res = await t.call(t.manager, method, url, body);
    assert.equal(res.status, 400, url);
  }
  assert.equal((await t.model('Part').findById(pB._id)).totalStock, 10);
});

test('records a manager creates are forced into their own branch', async () => {
  const job = await t.call(t.manager, 'POST', '/jobs', {
    branch: t.B._id,
    vehicleNumber: 'N2',
    brand: 'x',
    mechanic: 'm',
  });
  assert.equal(job.body.job.branch._id, String(t.A._id));
  const part = await t.call(t.manager, 'POST', '/parts', { branch: t.B._id, partNumber: 'NEW', partName: 'n' });
  assert.equal(part.body.part.branch, String(t.A._id));
});

test('vendors belong to no branch: a manager can see, buy from, change and remove any of them', async () => {
  const line = { qty: 1, purchasePrice: 1, sellingPrice: 1 };
  const listed = (await t.call(t.manager, 'GET', `/vendors?branch=${t.A._id}`)).body.vendors.map((v) => v.name);
  assert.ok(listed.includes('vB'));
  const noted = await t.call(t.manager, 'POST', '/vendors', { name: 'mine', branches: [t.B._id] });
  assert.deepEqual(noted.body.vendor.branches, [String(t.B._id)]);

  const url = `/vendors/${vendorB._id}`;
  const single = await t.call(t.manager, 'POST', `/parts/${pA._id}/purchase`, { vendorId: vendorB._id, ...line });
  assert.equal(single.status, 201);
  const item = { partId: pA._id, qty: 1, purchaseCost: 1, sellingPrice: 1 };
  const bulk = await t.call(t.manager, 'POST', '/purchases', { vendorId: vendorB._id, items: [item] });
  assert.equal(bulk.status, 201);
  assert.equal((await t.call(t.manager, 'GET', url)).status, 200);
  assert.equal((await t.call(t.manager, 'PATCH', url, { name: 'vB renamed' })).status, 200);
  assert.equal((await t.call(t.employee, 'PATCH', url, { name: 'x' })).status, 403);
  assert.equal((await t.call(t.employee, 'DELETE', url)).status, 403);
  assert.equal((await t.call(t.manager, 'DELETE', url)).status, 200);
});

test('legitimate access still works', async () => {
  assert.equal((await t.call(t.manager, 'GET', `/parts/${pA._id}`)).status, 200);
  assert.equal((await t.call(t.manager, 'PATCH', `/vendors/${vendorA._id}`, { phone: '1' })).status, 200);
  assert.equal((await t.call(t.admin, 'GET', `/parts/${pB._id}`)).status, 200);
  assert.equal((await t.call(t.admin, 'PATCH', `/jobs/${jB._id}`, { sparesUsed: [spare(pB)] })).status, 200);
});
