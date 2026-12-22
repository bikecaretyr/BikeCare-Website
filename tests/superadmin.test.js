const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, part, job;

before(async () => {
  t = await setup();
  part = await t.makePart(t.A._id, 'PA');
  job = await t.makeJob(t.A._id, 'AAA', { labourCharge: 100 });
});
after(() => t.teardown());

const sa = (method, url, body) => t.call('superadmin', method, url, body);
const ok = async (method, url, body) => {
  const res = await sa(method, url, body);
  assert.ok(res.status < 300, `${method} ${url} -> ${res.status} ${res.body.message}`);
  return res.body;
};

test('superadmin can write records despite having no user document', async () => {
  const spare = { partId: part._id, vendorBatchId: part.vendorBatches[0]._id, qty: 1 };
  const booking = await t.model('Booking').create({ branch: t.A._id, customerName: 'c', customerPhone: '9876543210', preferredDate: new Date() });
  const approval = await t.model('ApprovalRequest').create({ type: 'job_delete', requestedBy: t.employee._id, branch: t.A._id, targetModel: 'JobCard', targetId: job._id });

  await ok('POST', '/jobs', { branch: t.A._id, vehicleNumber: 'N', brand: 'x', mechanic: 'm', sparesUsed: [spare] });
  await ok('PATCH', `/jobs/${job._id}`, { workDone: 'done' });
  await ok('POST', `/jobs/${job._id}/spares`, { sparesUsed: [spare] });
  await ok('POST', `/jobs/${job._id}/payment`, { amount: 10, mode: 'Cash' });
  await ok('POST', '/parts', { branch: t.A._id, partNumber: 'NEW', partName: 'n' });
  await ok('PATCH', `/parts/${part._id}`, { partName: 'renamed' });
  await ok('POST', `/parts/${part._id}/purchase`, { vendorId: t.shared._id, qty: 1, purchasePrice: 1, sellingPrice: 1 });
  await ok('POST', '/purchases', { vendorId: t.shared._id, branch: t.A._id, totalCost: 1, items: [{ partId: part._id, qty: 1, purchaseCost: 1, sellingPrice: 1 }] });
  await ok('PATCH', `/bookings/${booking._id}`, { status: 'Confirmed' });
  await ok('POST', `/bookings/${booking._id}/convert`, {});
  await ok('POST', `/approvals/${approval._id}/review`, { action: 'reject' });
});

test('superadmin has no own requests or password to change', async () => {
  assert.deepEqual((await ok('GET', '/approvals/my')).requests, []);
  const res = await sa('PATCH', '/auth/password', { currentPassword: 'a', newPassword: 'abcdefgh' });
  assert.equal(res.status, 400);
});
