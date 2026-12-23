const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
  const day = (n) => new Date(Date.UTC(2026, 0, n));
  const owed = (branch, vehicle, n, extra) =>
    t.makeJob(branch._id, vehicle, { labourCharge: 100, serviceInDate: day(n), ...extra });

  await owed(t.A, 'DELIVERED', 1, { status: 'Delivered', customerName: 'Anu', customerPhone: '9000000001' });
  await owed(t.A, 'CREDIT', 2, { paymentMode: 'Credit' });
  await owed(t.A, 'OPEN', 3);
  await owed(t.A, 'CANCELLED', 4, { status: 'Cancelled', paymentMode: 'Credit' });
  await owed(t.A, 'PAID', 5, { status: 'Delivered', paymentHistory: [{ amount: 100, mode: 'Cash' }] });
  await owed(t.B, 'OTHER', 6, { status: 'Delivered' });

  const sale = (branch, customerName, paid) =>
    t.model('Sale').create({
      branch: branch._id,
      customerName,
      customerPhone: '9000000002',
      items: [{ partId: branch._id, vendorBatchId: branch._id, partName: 'x', sellingPrice: 50.5, qty: 1 }],
      paymentHistory: paid ? [{ amount: paid, mode: 'Cash' }] : [],
    });
  await sale(t.A, 'Bala', 0.25);
  await sale(t.A, 'Paid', 50.5);
  await sale(t.B, 'Chitra', 0);
});
after(() => t.teardown());

const get = async (user, query = '') => (await t.call(user, 'GET', `/credits?${query}`)).body;

test('lists unpaid jobs and sales of the own branch, newest first', async () => {
  const body = await get(t.manager, `branch=${t.B._id}`);
  assert.deepEqual(
    body.credits.map((c) => [c.kind, c.vehicleNumber || c.customerName]),
    [
      ['sale', 'Bala'],
      ['job', 'CREDIT'],
      ['job', 'DELIVERED'],
    ]
  );
  assert.deepEqual(body.summary, { outstanding: 250.25, count: 3 });
  assert.equal(body.total, 3);

  const [sale, , job] = body.credits;
  assert.match(sale.number, /^CS-A-/);
  assert.match(job.number, /^JC-A-/);
  assert.equal(job.branch.code, 'A');
  assert.deepEqual([sale.totalAmount, sale.paidAmount, sale.balanceAmount], [50.5, 0.25, 50.25]);
  assert.equal(job.date, '2026-01-01T00:00:00.000Z');
});

test('global roles see every branch or one; employees see nothing', async () => {
  for (const user of [t.admin, 'superadmin']) {
    assert.equal((await get(user)).summary.count, 5);
    assert.deepEqual((await get(user, `branch=${t.B._id}`)).summary, { outstanding: 150.5, count: 2 });
    assert.equal((await t.call(user, 'GET', '/credits?branch=abc')).status, 400);
  }
  assert.equal((await t.call(t.employee, 'GET', '/credits')).status, 403);
});

test('pages do not repeat rows, and the summary covers all matches', async () => {
  const pages = [await get(t.admin, 'limit=2'), await get(t.admin, 'limit=2&page=2')];
  pages.push(await get(t.admin, 'limit=2&page=3'));
  assert.equal(new Set(pages.flatMap((p) => p.credits.map((c) => c._id))).size, 5);
  assert.ok(pages.every((p) => p.summary.count === 5 && p.pages === 3));
});

test('searches number, customer, phone and vehicle', async () => {
  const found = async (search) => (await get(t.manager, `search=${encodeURIComponent(search)}`)).summary.count;
  assert.equal(await found('anu'), 1);
  assert.equal(await found('9000000002'), 1);
  assert.equal(await found('deliv'), 1);
  assert.equal(await found('CS-A'), 1);
  assert.equal(await found('.*'), 0);
  assert.deepEqual(await get(t.manager, 'search=nobody').then((b) => b.summary), { outstanding: 0, count: 0 });
});

test('a collected sale leaves the list', async () => {
  const [sale] = (await get(t.manager, 'search=Bala')).credits;
  await t.call(t.manager, 'POST', `/sales/${sale._id}/payments`, { amount: sale.balanceAmount, mode: 'Cash' });
  assert.equal((await get(t.manager, 'search=Bala')).total, 0);
});
