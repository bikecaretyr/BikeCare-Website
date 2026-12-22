const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
  const batch = (purchasePrice, stock, isActive = true) => ({ vendorId: t.shared._id, purchasePrice, sellingPrice: 99, stock, isActive });
  await t.model('Part').create({ partNumber: 'PA', partName: 'a', branch: t.A._id, vendorBatches: [batch(10, 3), batch(20, 2), batch(500, 4, false)] });
  await t.model('Part').create({ partNumber: 'PB', partName: 'b', branch: t.B._id, vendorBatches: [batch(7, 1)] });
  await t.makeJob(t.A._id, 'AAA', { labourCharge: 100 });
  await t.makeJob(t.B._id, 'BBB', { labourCharge: 40 });
});
after(() => t.teardown());

test('inventory value is purchase cost of stock in active batches', async () => {
  const value = async (user) => (await t.call(user, 'GET', '/reports/inventory')).body.totalInventoryValue;
  assert.equal(await value(t.admin), 77);
  assert.equal(await value(t.manager), 70);
});

test('admin can filter the revenue report by branch', async () => {
  const res = await t.call(t.admin, 'GET', `/reports/revenue?branch=${t.B._id}`);
  assert.equal(res.body.totals.totalRevenue, 40);
  assert.equal((await t.call(t.admin, 'GET', '/reports/revenue?branch=bad')).status, 400);
});
