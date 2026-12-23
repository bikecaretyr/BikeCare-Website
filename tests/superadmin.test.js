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
  const booking = await t
    .model('Booking')
    .create({ branch: t.A._id, customerName: 'c', customerPhone: '9876543210', preferredDate: new Date() });
  const approval = await t.model('ApprovalRequest').create({
    type: 'job_delete',
    requestedBy: t.employee._id,
    branch: t.A._id,
    targetModel: 'JobCard',
    targetId: job._id,
  });

  await ok('POST', '/jobs', { branch: t.A._id, vehicleNumber: 'N', brand: 'x', mechanic: 'm', sparesUsed: [spare] });
  await ok('PATCH', `/jobs/${job._id}`, { workDone: 'done' });
  await ok('POST', `/jobs/${job._id}/spares`, { sparesUsed: [spare] });
  await ok('POST', `/jobs/${job._id}/payment`, { amount: 10, mode: 'Cash' });
  await ok('POST', '/parts', { branch: t.A._id, partNumber: 'NEW', partName: 'n' });
  await ok('PATCH', `/parts/${part._id}`, { partName: 'renamed' });
  await ok('POST', `/parts/${part._id}/purchase`, {
    vendorId: t.shared._id,
    qty: 1,
    purchasePrice: 1,
    sellingPrice: 1,
  });
  await ok('POST', '/purchases', {
    vendorId: t.shared._id,
    branch: t.A._id,
    totalCost: 1,
    items: [{ partId: part._id, qty: 1, purchaseCost: 1, sellingPrice: 1 }],
  });
  await ok('PATCH', `/bookings/${booking._id}`, { status: 'Confirmed' });
  await ok('POST', `/bookings/${booking._id}/convert`, {});
  await ok('POST', `/approvals/${approval._id}/review`, { action: 'reject' });
});

test('superadmin has no own requests or password to change', async () => {
  assert.deepEqual((await ok('GET', '/approvals/my')).requests, []);
  const res = await sa('PATCH', '/auth/password', { currentPassword: 'a', newPassword: 'abcdefgh' });
  assert.equal(res.status, 400);
});

test('audit log is paged, searchable and names the users', async () => {
  const log = (actor, action, targetModel) => t.model('AuditLog').create({ actor, action, targetModel });
  await log(t.employee.id, 'ZZ_FIRST', 'Zebra');
  await log('superadmin', 'ZZ_SECOND', 'Zebra');
  await log('system', 'ZZ_(THIRD)', 'Zebra');

  const first = await ok('GET', '/superadmin/audit?search=zebra&limit=2');
  assert.deepEqual([first.total, first.pages, first.count], [3, 2, 2]);
  const second = await ok('GET', '/superadmin/audit?search=zebra&limit=2&page=2');
  assert.equal(second.logs[0].action, 'ZZ_FIRST');
  assert.equal(second.logs[0].actorName, 'employee');
  assert.equal(first.logs[0].actorName, undefined);

  assert.equal((await ok('GET', `/superadmin/audit?actor=${t.employee.id}&search=zz`)).total, 1);
  assert.equal((await ok('GET', '/superadmin/audit?action=(third')).total, 1);
  for (const user of [t.admin, t.manager, t.employee]) {
    assert.equal((await t.call(user, 'GET', '/superadmin/audit')).status, 403);
  }
});

test('branches change GST only through their GST call', async () => {
  const gst = { partsRate: 5 };
  const created = await ok('POST', '/branches', { name: 'C', code: 'C', gst, isActive: false });
  assert.equal(created.branch.gst.partsRate, 18);
  assert.equal(created.branch.isActive, true);
  const url = `/branches/${created.branch._id}`;
  const updated = await ok('PATCH', url, { phone: '9876543210', gst, isActive: false });
  assert.equal(updated.branch.phone, '9876543210');
  assert.equal(updated.branch.gst.partsRate, 18);
  assert.equal(updated.branch.isActive, true);
  assert.equal((await ok('PATCH', `${url}/gst`, gst)).branch.gst.partsRate, 5);

  for (const user of [t.manager, t.employee]) {
    assert.equal((await t.call(user, 'PATCH', url, { name: 'x' })).status, 403);
    assert.equal((await t.call(user, 'POST', '/branches', { name: 'D', code: 'D' })).status, 403);
    assert.equal((await t.call(user, 'PATCH', `${url}/gst`, gst)).status, 403);
  }
  assert.equal((await t.call(t.manager, 'PATCH', `/branches/${t.A._id}/gst`, gst)).status, 200);
});

test('services keep to their allowed fields', async () => {
  const forced = { isActive: false, createdAt: '2000-01-01' };
  const { service } = await ok('POST', '/services', { name: 'Wash', price: 50, ...forced });
  assert.equal(service.isActive, true);
  assert.notEqual(service.createdAt.slice(0, 4), '2000');
  const updated = await ok('PATCH', `/services/${service._id}`, { price: 60, ...forced });
  assert.equal(updated.service.price, 60);
  assert.equal(updated.service.isActive, true);
  for (const user of [t.manager, t.employee]) {
    assert.equal((await t.call(user, 'PATCH', `/services/${service._id}`, { price: 1 })).status, 403);
  }
});
