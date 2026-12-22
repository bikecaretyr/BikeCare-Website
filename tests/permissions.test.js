const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, part;
before(async () => {
  t = await setup();
  part = await t.makePart(t.A._id, 'P1', 50);
});
after(() => t.teardown());

const CHARGES = { labourCharge: 500, waterWash: 50, discount: 20, paymentMode: 'Credit' };
const spare = (extra = {}) => ({ partId: part._id, vendorBatchId: part.vendorBatches[0]._id, qty: 1, ...extra });
const patch = (user, job, body) => t.call(user, 'PATCH', `/jobs/${job._id}`, body);
const jobNow = (job) => t.model('JobCard').findById(job._id).lean();

test('an employee cannot set charges when creating a job', async () => {
  const body = { vehicleNumber: 'N1', brand: 'x', mechanic: 'm', ...CHARGES };
  const extraItems = [{ kind: 'labour', description: 'x', qty: 1, rate: 999 }];
  const res = await t.call(t.employee, 'POST', '/jobs', { ...body, extraItems });
  assert.equal(res.status, 201);
  const { job } = res.body;
  assert.deepEqual([job.labourCharge, job.waterWash, job.discount, job.extraItems.length], [0, 0, 0, 0]);
  assert.equal(job.paymentMode, 'Cash');
  assert.equal((await t.call(t.employee, 'POST', '/jobs', { ...body, status: 'Cancelled' })).status, 403);
});

test('an employee may only progress an open job', async () => {
  const job = await t.makeJob(t.A._id, 'N2', { labourCharge: 300 });
  for (const change of [...Object.entries(CHARGES), ['sparesUsed', [spare({ sellingPrice: 0.5 })]]])
    assert.equal((await patch(t.employee, job, Object.fromEntries([change]))).status, 403, change[0]);
  assert.equal((await patch(t.employee, job, { status: 'Cancelled' })).status, 403);
  assert.equal((await jobNow(job)).labourCharge, 300);

  const progress = { status: 'Ready', workDone: 'done', engineOil: 'oil' };
  assert.equal((await patch(t.employee, job, progress)).status, 200);
  await t.model('JobCard').updateOne({ _id: job._id }, { status: 'Delivered' });
  assert.equal((await patch(t.employee, job, { status: 'Received' })).status, 403);
});

test('an employee collects payments but issues no invoice', async () => {
  const job = await t.makeJob(t.A._id, 'N3', { labourCharge: 100 });
  const paid = await t.call(t.employee, 'POST', `/jobs/${job._id}/payment`, { amount: 40, mode: 'UPI' });
  assert.equal(paid.status, 200);
  assert.equal((await t.call(t.employee, 'POST', `/jobs/${job._id}/invoice`)).status, 403);
});

test('a change of money is written to the audit log', async () => {
  const job = await t.makeJob(t.A._id, 'N4', { labourCharge: 100 });
  assert.equal((await patch(t.manager, job, { labourCharge: 10 })).status, 200);
  const entry = await t.model('AuditLog').findOne({ action: 'UPDATE_JOB', targetId: String(job._id) });
  assert.deepEqual(entry.meta.labourCharge, { from: 100, to: 10 });
});

test('only managers and admins change a booking status', async () => {
  const booking = await t.model('Booking').create({
    branch: t.A._id,
    customerName: 'c',
    customerPhone: '9876543210',
    preferredDate: new Date(),
  });
  const url = `/bookings/${booking._id}`;
  assert.equal((await t.call(t.employee, 'PATCH', url, { status: 'Rejected' })).status, 403);
  assert.equal((await t.call(t.manager, 'PATCH', url, { status: 'Confirmed' })).status, 200);
});

test('employees never receive purchase prices or vendor phone numbers', async () => {
  await t.shared.updateOne({ phone: '9000000000' });
  const get = async (user, url) => (await t.call(user, 'GET', url)).body;
  const batchOf = async (user) => (await get(user, `/parts/${part._id}`)).part.vendorBatches[0];

  assert.equal((await batchOf(t.manager)).purchasePrice, 1);
  assert.equal((await batchOf(t.employee)).sellingPrice, 2);
  await t.call(t.employee, 'PATCH', `/parts/${part._id}`, { partName: 'renamed' });
  for (const url of ['/parts', `/parts/${part._id}`, '/vendors', '/approvals/my']) {
    const text = JSON.stringify(await get(t.employee, url));
    assert.doesNotMatch(text, /purchasePrice|9000000000/, url);
  }
});

test('deactivating a user ends the refresh session', async () => {
  const User = t.model('User');
  await User.updateOne({ _id: t.employee._id }, { refreshToken: 'stored' });
  assert.equal((await t.call(t.admin, 'PATCH', `/users/${t.employee._id}/deactivate`)).status, 200);
  assert.equal((await User.findById(t.employee._id).select('+refreshToken')).refreshToken, null);
});
