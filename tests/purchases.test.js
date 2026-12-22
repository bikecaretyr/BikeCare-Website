const { test, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, Part, Entry, Purchase, vendor, pA, pA2, pB;
before(async () => {
  t = await setup();
  [Part, Entry, Purchase] = ['Part', 'PurchaseEntry', 'Purchase'].map(t.model);
  vendor = await t.model('Vendor').create({ name: 'Acme Traders', paymentDueDays: 10 });
  pA = await t.makePart(t.A._id, 'BRK-1', 0);
  pA2 = await t.makePart(t.A._id, 'CHN-1', 0);
  pB = await t.makePart(t.B._id, 'OIL-9', 0);
});
after(() => t.teardown());

const item = (part, extra) => ({ partId: part._id, qty: 2, purchaseCost: 10.1, sellingPrice: 15, ...extra });
const bulk = (user, body) => t.call(user, 'POST', '/purchases', { vendorId: vendor._id, ...body });
const single = (user, part, body) =>
  t.call(user, 'POST', `/parts/${part._id}/purchase`, {
    vendorId: vendor._id,
    qty: 3,
    purchasePrice: 7,
    sellingPrice: 9,
    ...body,
  });
const list = (user, query = '') => t.call(user, 'GET', `/purchases${query}`);
const stockOf = async (part) => (await Part.findById(part._id)).totalStock;
const snapshot = async () => ({
  parts: await Part.find().sort({ _id: 1 }).lean(),
  entries: await Entry.countDocuments(),
  purchases: await Purchase.countDocuments(),
});
const reset = () => Promise.all([Entry.deleteMany(), Purchase.deleteMany()]);

test('a recorded purchase adds a batch and an entry', async () => {
  const res = await single(t.manager, pA, { qty: '3' });
  assert.equal(res.status, 201, res.body.message);
  assert.equal(res.body.message, 'Stock updated. 3 units of BRK-1 added from Acme Traders.');
  assert.equal(res.body.purchaseEntry.batchId, res.body.part.vendorBatches.at(-1)._id);
  assert.equal(await stockOf(pA), 3);
  assert.equal((await single('superadmin', pB, {})).status, 201);
});

test('a purchase that fails part way changes nothing', async () => {
  const before = await snapshot();
  mock.method(Entry, 'create', async () => {
    throw new Error('entry failed');
  });
  assert.equal((await single(t.manager, pA)).status, 500);
  mock.restoreAll();
  assert.deepEqual(await snapshot(), before);

  const save = Part.prototype.save;
  let saves = 0;
  mock.method(Part.prototype, 'save', function (...args) {
    saves += 1;
    if (saves === 2) throw new Error('second save failed');
    return save.apply(this, args);
  });
  assert.equal((await bulk(t.manager, { items: [item(pA), item(pA2)] })).status, 500);
  mock.restoreAll();
  assert.deepEqual(await snapshot(), before);
});

test('the server totals a bulk purchase and adds a part listed twice as two batches', async () => {
  const before = (await Part.findById(pA2._id)).vendorBatches.length;
  const items = [item(pA2), item(pA2, { qty: 5, purchaseCost: 3 })];
  const res = await bulk(t.manager, { branch: t.B._id, items, miscCost: 4.5, totalCost: 1 });
  assert.equal(res.status, 201, res.body.message);
  assert.equal(res.body.purchase.totalCost, 39.7);
  assert.equal(res.body.purchase.branch, String(t.A._id));
  assert.equal((await Part.findById(pA2._id)).vendorBatches.length, before + 2);
  assert.equal(await stockOf(pA2), 7);
});

test('admins choose the branch of a bulk purchase', async () => {
  for (const user of [t.admin, 'superadmin']) {
    const missing = await bulk(user, { items: [item(pB)] });
    assert.deepEqual([missing.status, missing.body.message], [400, 'Branch is required.']);
    const res = await bulk(user, { branch: t.B._id, items: [item(pB)] });
    assert.equal(res.status, 201, res.body.message);
    assert.equal(res.body.purchase.branch, String(t.B._id));
  }
});

test('invalid input is refused without changing anything', async () => {
  const removed = await t.makePart(t.A._id, 'OLD', 0);
  await Part.updateOne({ _id: removed._id }, { isActive: false });
  const before = await snapshot();
  const bad = [
    {},
    { qty: 2 },
    item(pA, { qty: 0 }),
    item(pA, { qty: 1.5 }),
    item(pA, { purchaseCost: -1 }),
    item(pA, { sellingPrice: '' }),
    item(pB),
    item(removed),
  ];
  for (const line of bad) {
    const res = await bulk(t.manager, { items: [item(pA), line] });
    assert.equal(res.status, 400, JSON.stringify(line));
    assert.ok(res.body.message);
  }
  assert.equal((await bulk(t.manager, { items: [] })).status, 400);
  assert.equal((await bulk(t.manager, { items: [item(pA)], miscCost: -1 })).status, 400);
  assert.equal((await single(t.manager, pA, { qty: 0 })).status, 400);
  assert.equal((await single(t.manager, removed)).status, 400);
  assert.equal((await single(t.manager, pB)).status, 403);
  assert.equal((await single(t.employee, pA)).status, 403);
  assert.equal((await bulk(t.employee, { items: [item(pA)] })).status, 403);
  assert.deepEqual(await snapshot(), before);
});

test('both kinds of purchase are listed as one paged and searchable list', async () => {
  await reset();
  await single(t.manager, pA);
  await bulk(t.manager, { items: [item(pA2)], miscCost: 5 });
  await single(t.manager, pA2);
  await bulk(t.admin, { branch: t.B._id, items: [item(pB)] });

  const first = await list(t.manager, '?limit=2');
  assert.equal(first.status, 200, first.body.message);
  assert.deepEqual([first.body.count, first.body.total, first.body.pages], [2, 3, 2]);
  const second = await list(t.manager, '?limit=2&page=2');
  const rows = [...first.body.purchases, ...second.body.purchases];
  assert.deepEqual(
    rows.map((row) => row.kind),
    ['single', 'bulk', 'single']
  );

  const [, bulkRow, oldest] = rows;
  assert.equal(bulkRow.vendor.name, 'Acme Traders');
  assert.equal(bulkRow.branch.name, 'A');
  assert.equal(bulkRow.items[0].part.partNumber, 'CHN-1');
  assert.deepEqual([bulkRow.miscCost, bulkRow.totalCost, bulkRow.paymentPaid], [5, 25.2, false]);
  assert.deepEqual([oldest.miscCost, oldest.totalCost, oldest.items[0].qty], [0, 21, 3]);

  const totals = async (query) => (await list(t.manager, query)).body.total;
  assert.equal(await totals('?search=chn'), 2);
  assert.equal(await totals('?search=acme'), 3);
  assert.equal(await totals('?search=oil'), 0);
  assert.equal(await totals(`?part=${pA2._id}`), 2);
  assert.equal(await totals(`?part=${pA2._id}&search=brk`), 0);
  assert.equal(await totals(`?vendor=${t.shared._id}`), 0);
  assert.equal(await totals(`?vendor=${vendor._id}&branch=${t.B._id}`), 3);

  for (const user of [t.admin, 'superadmin']) {
    assert.equal((await list(user)).body.total, 4);
    assert.equal((await list(user, `?branch=${t.B._id}`)).body.total, 1);
  }
  assert.equal((await list(t.employee)).status, 403);
});

test('the summary counts unpaid purchases in scope, whatever the search and page', async () => {
  await reset();
  const day = 24 * 60 * 60 * 1000;
  const due = (days, extra) => ({
    vendor: vendor._id,
    branch: t.A._id,
    paymentDueDate: new Date(Date.now() + days * day),
    ...extra,
  });
  const entry = { part: pA._id, qty: 1, purchasePrice: 1, sellingPrice: 1 };
  await Entry.create([due(-1, entry), due(2, entry), due(10, entry), due(-1, { ...entry, paymentPaid: true })]);
  await Purchase.create([due(-5, { totalCost: 1 }), due(1, { totalCost: 1, branch: t.B._id })]);

  const res = await list(t.manager, '?search=nothing&page=3');
  assert.deepEqual(res.body.summary, { overdue: 2, dueSoon: 1 });
  assert.deepEqual((await list('superadmin')).body.summary, { overdue: 2, dueSoon: 2 });
  assert.equal((await list(t.manager, '?unpaid=true')).body.total, 4);
});

test('old records with missing fields can be listed and paid', async () => {
  await reset();
  const { insertedId: entryId } = await Entry.collection.insertOne({ branch: t.A._id, vendor: vendor._id });
  const { insertedId: bulkId } = await Purchase.collection.insertOne({ branch: t.A._id });

  const res = await list(t.manager, '?unpaid=true');
  assert.equal(res.status, 200, res.body.message);
  assert.equal(res.body.total, 2);

  for (const [id, kind] of [
    [entryId, 'single'],
    [bulkId, 'bulk'],
  ]) {
    const paid = await t.call(t.manager, 'PATCH', `/purchases/${id}/paid`);
    assert.equal(paid.status, 200, paid.body.message);
    assert.deepEqual([paid.body.purchase.kind, paid.body.purchase.paymentPaid], [kind, true]);
    assert.ok(paid.body.purchase.paymentPaidAt);
  }
  assert.equal((await list(t.manager, '?unpaid=true')).body.total, 0);
});

test('only managers of the branch, admins and the superadmin mark purchases paid', async () => {
  const other = await Purchase.create({ vendor: vendor._id, branch: t.B._id, totalCost: 1 });
  const url = `/purchases/${other._id}/paid`;
  assert.equal((await t.call(t.manager, 'PATCH', url)).status, 403);
  assert.equal((await t.call(t.employee, 'PATCH', url)).status, 403);
  assert.equal((await Purchase.findById(other._id)).paymentPaid, false);
  for (const user of [t.admin, 'superadmin']) assert.equal((await t.call(user, 'PATCH', url)).status, 200);
  assert.equal((await t.call(t.admin, 'PATCH', `/purchases/${t.A._id}/paid`)).status, 404);
});
