const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');
const { startOfToday, dateRange } = require('../server/modules/reports/period');

let t;
before(async () => {
  t = await setup();
  const batch = (purchasePrice, stock, isActive = true) => ({
    vendorId: t.shared._id,
    purchasePrice,
    sellingPrice: 99,
    stock,
    isActive,
  });
  await t.model('Part').create({
    partNumber: 'PA',
    partName: 'a',
    branch: t.A._id,
    vendorBatches: [batch(10, 3), batch(20, 2), batch(500, 4, false)],
  });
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

test('periods start at midnight in India', () => {
  // 00:30 on 1 January 2027 in India, still 2026 in UTC
  const now = new Date('2026-12-31T19:00:00Z');
  const midnight = new Date('2026-12-31T18:30:00Z');
  assert.deepEqual(startOfToday(now), midnight);
  assert.deepEqual(dateRange('today', now), { $gte: midnight });
  assert.deepEqual(dateRange('yesterday', now), { $gte: new Date('2026-12-30T18:30:00Z'), $lt: midnight });
  assert.deepEqual(dateRange('year', now), { $gte: midnight });
  assert.deepEqual(dateRange('lastMonth', now), { $gte: new Date('2026-11-30T18:30:00Z'), $lt: midnight });
});

test('today, yesterday and daily revenue follow the Indian date', async () => {
  const C = await t.model('Branch').create({ name: 'C', code: 'C' });
  const midnight = startOfToday();
  const at = (ms) => new Date(midnight.getTime() + ms);
  await t.makeJob(C._id, 'CCC', { labourCharge: 10, serviceInDate: at(60000) });
  await t.makeJob(C._id, 'DDD', { labourCharge: 20, serviceInDate: at(-60000) });

  const report = async (period) =>
    (await t.call(t.admin, 'GET', `/reports/revenue?branch=${C._id}&period=${period}`)).body;
  assert.equal((await report('today')).totals.totalRevenue, 10);
  const yesterday = await report('yesterday');
  assert.equal(yesterday.totals.totalRevenue, 20);
  const istDay = (date) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  assert.deepEqual(
    yesterday.dailyRevenue.map((day) => [day._id, day.revenue]),
    [
      [istDay(at(-60000)), 20],
      [istDay(at(60000)), 10],
    ]
  );
  const dashboard = await t.call(t.admin, 'GET', `/reports/dashboard?branch=${C._id}`);
  assert.equal(dashboard.body.stats.todayJobs, 1);
  assert.equal(dashboard.body.stats.todayRevenue, 10);
});

test('counter sales are net of returns and unpaid balances count as credit', async () => {
  const D = await t.model('Branch').create({ name: 'D', code: 'D' });
  const E = await t.model('Branch').create({ name: 'E', code: 'E' });
  const sale = (branch, price, extra = {}) =>
    t.model('Sale').create({
      branch,
      items: [{ partId: t.shared._id, vendorBatchId: t.shared._id, sellingPrice: price, qty: 1 }],
      ...extra,
    });
  await sale(D._id, 100, { creditedAmount: 30, paymentHistory: [{ amount: 20, mode: 'Cash' }] });
  const old = await sale(D._id, 200);
  await t.model('Sale').collection.updateOne({ _id: old._id }, { $set: { createdAt: new Date('2020-01-01') } });
  await sale(E._id, 999);
  // Delivered and unpaid, marked credit and open, then cancelled and paid jobs that owe nothing
  await t.makeJob(D._id, 'E1', { labourCharge: 40, status: 'Delivered' });
  await t.makeJob(D._id, 'E2', { labourCharge: 60, paymentMode: 'Credit' });
  await t.makeJob(D._id, 'E3', { labourCharge: 500, paymentMode: 'Credit', status: 'Cancelled' });
  await t.makeJob(D._id, 'E4', { labourCharge: 500, paymentHistory: [{ amount: 500, mode: 'Cash' }] });

  const dashboard = (await t.call(t.admin, 'GET', `/reports/dashboard?branch=${D._id}`)).body.stats;
  assert.deepEqual(dashboard.counterSales, { today: 70, total: 270 });
  assert.equal(dashboard.pendingCredits, 50 + 200 + 40 + 60);

  const revenue = async (query) => (await t.call(t.admin, 'GET', `/reports/revenue?branch=${D._id}${query}`)).body;
  assert.deepEqual((await revenue('')).counterSales, { count: 2, gross: 300, returned: 30, net: 270 });
  assert.deepEqual((await revenue('&period=today')).counterSales, { count: 1, gross: 100, returned: 30, net: 70 });
});

test('inventory report counts every part but lists at most 100', async () => {
  const F = await t.model('Branch').create({ name: 'F', code: 'F' });
  const parts = Array.from({ length: 101 }, (_, i) => ({
    partNumber: `F${i}`,
    partName: 'f',
    branch: F._id,
    minStock: 1,
  }));
  await t.model('Part').insertMany(parts);
  const res = await t.call(t.admin, 'GET', `/reports/inventory?branch=${F._id}`);
  assert.equal(res.body.totalParts, 101);
  assert.equal(res.body.lowStockCount, 101);
  assert.equal(res.body.lowStock.length, 100);
  assert.equal(res.body.allParts.length, 100);
});

test('managers only get their own branch and employees get no reports', async () => {
  for (const url of ['/reports/dashboard', '/reports/inventory', '/reports/revenue']) {
    const own = await t.call(t.manager, 'GET', url);
    const forced = await t.call(t.manager, 'GET', `${url}?branch=${t.B._id}`);
    assert.deepEqual(forced.body, own.body, url);
    assert.equal((await t.call(t.employee, 'GET', url)).status, 403);
    assert.equal((await t.call('superadmin', 'GET', url)).status, 200);
  }
});
