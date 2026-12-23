const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, pA, pB;
before(async () => {
  t = await setup();
  const Part = t.model('Part');
  pA = await t.makePart(t.A._id, 'BRK-1', 2);
  await Part.updateOne({ _id: pA._id }, { partName: 'Brake shoe', brand: 'Bosch' });
  await t.makePart(t.A._id, 'CHN-1', 20);
  await t.makePart(t.A._id, 'OIL-1', 0);
  pB = await t.makePart(t.B._id, 'BRK-9', 1);
});
after(() => t.teardown());

const numbers = (res) => res.body.parts.map((part) => part.partNumber);
const list = (user, query = '') => t.call(user, 'GET', `/parts${query}`);

test('parts are paged in a stable order', async () => {
  const first = await list(t.employee, '?limit=2');
  assert.deepEqual(numbers(first), ['BRK-1', 'CHN-1']);
  assert.deepEqual([first.body.count, first.body.total, first.body.page, first.body.pages], [2, 3, 1, 2]);
  assert.deepEqual(numbers(await list(t.employee, '?limit=2&page=2')), ['OIL-1']);
});

test('parts can be searched by number, name or brand, and filtered by stock', async () => {
  for (const search of ['brk', 'shoe', 'bosch']) {
    assert.deepEqual(numbers(await list(t.manager, `?search=${search}`)), ['BRK-1'], search);
  }
  assert.equal((await list(t.manager, `?search=${encodeURIComponent('(')}`)).body.total, 0);
  assert.deepEqual(numbers(await list(t.manager, '?lowStock=true')), ['BRK-1', 'OIL-1']);
  assert.deepEqual(numbers(await list(t.manager, '?inStock=true')), ['BRK-1', 'CHN-1']);
  assert.deepEqual(numbers(await list(t.manager, '?lowStock=true&inStock=true&search=b')), ['BRK-1']);
});

test('only admins and the superadmin see other branches', async () => {
  for (const user of [t.manager, t.employee]) {
    assert.deepEqual(numbers(await list(user, `?branch=${t.B._id}&search=brk`)), ['BRK-1']);
    assert.equal((await t.call(user, 'GET', `/parts/${pB._id}`)).status, 403);
  }
  for (const user of [t.admin, 'superadmin']) {
    assert.equal((await list(user)).body.total, 4);
    assert.deepEqual(numbers(await list(user, `?branch=${t.B._id}`)), ['BRK-9']);
    assert.equal((await t.call(user, 'GET', `/parts/${pB._id}`)).status, 200);
  }
});

test('a new part keeps only the allowed fields', async () => {
  const body = { branch: t.B._id, partNumber: ' new-1 ', partName: 'n', totalStock: 50, isActive: false };
  const res = await t.call('superadmin', 'POST', '/parts', { ...body, vendorBatches: [{ stock: 50 }] });
  assert.equal(res.status, 201, res.body.message);
  const { partNumber, totalStock, isActive, vendorBatches } = res.body.part;
  assert.deepEqual([partNumber, totalStock, isActive, vendorBatches], ['NEW-1', 0, true, []]);

  assert.equal((await t.call(t.admin, 'POST', '/parts', { partNumber: 'x', partName: 'n' })).status, 400);
});

test('a part number already used in the branch answers 409', async () => {
  const created = await t.call(t.manager, 'POST', '/parts', { partNumber: 'brk-1', partName: 'n' });
  assert.deepEqual([created.status, created.body.partId], [409, String(pA._id)]);

  const other = await t.makePart(t.A._id, 'SPARE');
  for (const user of [t.manager, t.admin, 'superadmin']) {
    const res = await t.call(user, 'PATCH', `/parts/${other._id}`, { partNumber: 'brk-1' });
    assert.deepEqual([res.status, res.body.partId], [409, String(pA._id)]);
  }
  const same = await t.call(t.manager, 'PATCH', `/parts/${other._id}`, { partNumber: 'spare', totalStock: 99 });
  assert.deepEqual([same.status, same.body.part.totalStock], [200, 10]);
  assert.equal((await t.call(t.manager, 'PATCH', `/parts/${other._id}`, { partNumber: 'BRK-9' })).status, 200);
});

test('employee changes wait for approval and keep only the allowed fields', async () => {
  const part = await t.makePart(t.A._id, 'EMP');
  const attempts = [
    ['POST', '/parts', { partNumber: 'e-new', partName: 'n', totalStock: 5, reason: 'r' }, 'part_add'],
    ['PATCH', `/parts/${part._id}`, { partName: 'changed', totalStock: 5 }, 'part_edit'],
    ['DELETE', `/parts/${part._id}`, {}, 'part_delete'],
  ];
  for (const [method, url, body, type] of attempts) {
    assert.equal((await t.call(t.employee, method, url, body)).status, 202, type);
    const request = await t.model('ApprovalRequest').findOne({ type });
    assert.equal(request.requestedData?.totalStock, undefined, type);
  }
  const saved = await t.model('Part').findById(part._id);
  assert.deepEqual([saved.partName, saved.isActive], ['EMP', true]);
  assert.equal(await t.model('Part').countDocuments({ partNumber: 'E-NEW' }), 0);
  assert.equal((await t.call(t.employee, 'PATCH', `/parts/${pB._id}`, { partName: 'x' })).status, 403);
  assert.equal((await t.call(t.employee, 'DELETE', `/parts/${pB._id}`)).status, 403);
});

test('only managers of the branch deactivate batches, and a removed part leaves the list', async () => {
  const part = await t.makePart(t.A._id, 'GONE');
  const url = `/parts/${part._id}/batches/${part.vendorBatches[0]._id}/deactivate`;
  assert.equal((await t.call(t.employee, 'PATCH', url)).status, 403);
  const res = await t.call('superadmin', 'PATCH', url);
  assert.deepEqual([res.status, res.body.part.totalStock], [200, 0]);

  assert.equal((await t.call(t.manager, 'DELETE', `/parts/${part._id}`)).status, 200);
  assert.equal((await list(t.manager, '?search=GONE')).body.total, 0);
});

test('a new vendor keeps only the allowed fields, and employees see its name', async () => {
  const input = { name: 'allowed', isLegacy: true, isActive: false, branches: [t.B._id] };
  const mine = await t.call(t.manager, 'POST', '/vendors', input);
  assert.equal(mine.status, 201);
  const { isLegacy, isActive, branches } = mine.body.vendor;
  assert.deepEqual([isLegacy, isActive, branches], [false, true, [String(t.B._id)]]);

  const global = await t.call('superadmin', 'POST', '/vendors', { name: 'theirs', branches: [t.B._id] });
  assert.deepEqual(global.body.vendor.branches, [String(t.B._id)]);
  assert.equal((await t.call(t.employee, 'POST', '/vendors', { name: 'no' })).status, 403);
  const visible = (await t.call(t.employee, 'GET', '/vendors')).body.vendors.map((v) => v.name);
  assert.deepEqual(visible.sort(), ['allowed', 'shared', 'theirs']);
});
