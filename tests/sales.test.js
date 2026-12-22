const { test, before, beforeEach, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
  await t.model('Branch').updateOne({ _id: t.A._id }, { 'gst.number': '33ABCDE1234F1Z5' });
});
after(() => t.teardown());

let part;
let counter = 0;
beforeEach(async () => {
  part = await t.makePart(t.A._id, `S${++counter}`, 10);
});

const line = (p, qty, extra) => ({ partId: p._id, vendorBatchId: p.vendorBatches[0]._id, qty, ...extra });
const customer = { customerName: 'Ravi', customerPhone: '9876543210' };
const cash = (amount) => ({ amount, mode: 'Cash' });
const sell = (user, body = {}) => t.call(user, 'POST', '/sales', { items: [line(part, 2)], payment: cash(4), ...body });
const stockOf = async (p = part) => (await t.model('Part').findById(p._id)).totalStock;
const count = (name) => t.model(name).countDocuments();

test('staff sell from their own branch; admins must choose one', async () => {
  for (const user of [t.employee, t.manager]) {
    const res = await sell(user, { branch: t.B._id });
    assert.equal(res.status, 201);
    assert.equal(res.body.sale.branch.code, 'A');
    assert.equal(res.body.sale.totalAmount, 4);
    assert.equal(res.body.sale.paymentStatus, 'Paid');
    assert.match(res.body.sale.saleNo, /^CS-A-/);
  }
  assert.equal(await stockOf(), 6);
  for (const user of [t.admin, 'superadmin']) {
    assert.equal((await sell(user)).status, 400);
    assert.equal((await sell(user, { branch: t.A._id })).status, 201);
  }
});

test('a part of another branch cannot be sold', async () => {
  const other = await t.makePart(t.B._id, `OTHER${counter}`);
  assert.equal((await sell(t.manager, { items: [line(other, 1)], payment: cash(2) })).status, 400);
  assert.equal(await stockOf(other), 10);
});

test('invalid input is rejected and moves no stock', async () => {
  const bad = [
    { items: [] },
    { items: [{ qty: 1 }] },
    { items: [line(part, 0)] },
    { items: [line(part, 1.5)] },
    { items: [line(part, -1)] },
    { items: [line(part, 11)], payment: cash(22) },
    { items: [line(part, 1, { sellingPrice: -1 })] },
    { items: [line(part, 1, { sellingPrice: 'abc' })] },
    { discount: -1 },
    { discount: 4.01 },
    { payment: cash(4.01) },
    { payment: cash(0) },
    { payment: { amount: 4, mode: 'Credit' } },
    { customerPhone: '12345' },
    { customerGstin: 'WRONG' },
    { payment: undefined },
    { payment: cash(3), customerName: 'Ravi' },
  ];
  const sales = await count('Sale');
  for (const body of bad) assert.equal((await sell(t.manager, body)).status, 400, JSON.stringify(body));
  assert.equal(await count('Sale'), sales);
  assert.equal(await stockOf(), 10);
});

test('an inactive part cannot be sold', async () => {
  await t.model('Part').updateOne({ _id: part._id }, { isActive: false });
  assert.equal((await sell(t.manager)).status, 400);
});

test('employees cannot discount or change the price; managers can', async () => {
  const changed = { items: [line(part, 2, { sellingPrice: 3 })], payment: cash(6) };
  assert.equal((await sell(t.employee, changed)).status, 403);
  assert.equal((await sell(t.employee, { discount: 1, payment: cash(3) })).status, 403);
  assert.equal((await sell(t.employee, { items: [line(part, 2, { sellingPrice: 2 })], discount: 0 })).status, 201);

  const res = await sell(t.manager, {
    items: [line(part, 1, { sellingPrice: 10.006 }), line(part, 1, { sellingPrice: 10.006 })],
    discount: 0.014,
    payment: cash(20.01),
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.sale.items[0].qty, 2);
  assert.equal(res.body.sale.items[0].sellingPrice, 10.01);
  assert.equal(res.body.sale.totalAmount, 20.01);
});

test('an unpaid sale is collected in parts, never beyond the balance', async () => {
  const { sale } = (await sell(t.employee, { ...customer, payment: cash(1) })).body;
  assert.equal(sale.balanceAmount, 3);
  assert.equal(sale.paymentStatus, 'Partial');
  const pay = (user, amount, mode = 'UPI') => t.call(user, 'POST', `/sales/${sale._id}/payments`, { amount, mode });

  assert.equal((await pay(t.employee, 3.01)).status, 400);
  assert.equal((await pay(t.employee, 1, 'Credit')).status, 400);
  const both = await Promise.all([pay(t.employee, 3), pay(t.manager, 3)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 400]);
  const saved = await t.model('Sale').findById(sale._id);
  assert.equal(saved.balanceAmount, 0);
  assert.equal(saved.paymentHistory.length, 2);
  assert.equal((await pay(t.admin, 1)).status, 400);
});

test('other branches cannot see or collect a sale; global roles can', async () => {
  const other = await t.makePart(t.B._id, `B${counter}`);
  const created = await sell(t.admin, { ...customer, branch: t.B._id, items: [line(other, 1)], payment: undefined });
  const route = `/sales/${created.body.sale._id}`;
  for (const user of [t.manager, t.employee]) {
    assert.equal((await t.call(user, 'GET', route)).status, 403);
    assert.equal((await t.call(user, 'POST', `${route}/payments`, cash(1))).status, 403);
    const list = (await t.call(user, 'GET', `/sales?branch=${t.B._id}&limit=100`)).body;
    assert.ok(list.sales.every((s) => s.branch.code === 'A'));
  }
  assert.equal((await t.call(t.admin, 'GET', route)).body.sale.branch.code, 'B');
  assert.equal((await t.call('superadmin', 'POST', `${route}/payments`, cash(1))).status, 200);
  assert.equal((await t.call(t.manager, 'GET', '/sales/000000000000000000000000')).status, 404);
});

test('the list is paged, filtered and searched', async () => {
  await t.model('Sale').deleteMany({});
  await sell(t.manager, { customerName: 'Kumar (bulk)' });
  const { sale } = (await sell(t.manager, { ...customer, payment: undefined })).body;
  await sell(t.manager);
  const list = async (query) => (await t.call(t.employee, 'GET', `/sales?${query}`)).body;

  const [first, second] = [await list('limit=2'), await list('limit=2&page=2')];
  assert.deepEqual([first.total, first.pages, first.count, second.count], [3, 2, 2, 1]);
  assert.equal(new Set([...first.sales, ...second.sales].map((s) => s._id)).size, 3);
  assert.equal((await list('paymentStatus=Pending')).sales[0]._id, sale._id);
  assert.equal((await list('search=(bulk)')).total, 1);
  assert.equal((await list(`search=${sale.invoice.number}`)).total, 1);
  assert.equal((await list('status=Returned')).total, 0);
  const today = new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
  assert.equal((await list(`dateFrom=${today}&dateTo=${today}`)).total, 3);
  assert.equal((await list('dateTo=2020-01-01')).total, 0);
});

test('sales and jobs share one invoice series; a branch without GSTIN issues none', async () => {
  const number = (res) => Number(res.body.sale.invoice.number.split('/')[2]);
  const first = await sell(t.manager);
  const job = await t.makeJob(t.A._id, 'INV', { status: 'Ready', labourCharge: 100 });
  const issued = await t.call(t.manager, 'POST', `/jobs/${job._id}/invoice`);
  const last = await sell(t.manager);
  assert.equal(Number(issued.body.job.invoice.number.split('/')[2]), number(first) + 1);
  assert.equal(number(last), number(first) + 2);
  assert.equal(last.body.sale.invoice.partsRate, 18);

  const other = await t.makePart(t.B._id, `NOGST${counter}`);
  const plain = await sell(t.admin, { branch: t.B._id, items: [line(other, 1)], payment: cash(2) });
  assert.equal(plain.body.sale.invoice?.number, undefined);
});

test('a failure after the stock has moved rolls everything back', async () => {
  const first = await sell(t.manager);
  const sales = await count('Sale');
  const save = mock.method(t.model('Sale').prototype, 'save', async () => {
    throw new Error('disk full');
  });
  assert.equal((await sell(t.manager)).status, 500);
  save.mock.restore();
  assert.equal(await count('Sale'), sales);
  assert.equal(await stockOf(), 8);

  const next = await sell(t.manager);
  const sequence = (res, field) => Number(res.body.sale[field].split(/[-/]/).pop());
  assert.equal(sequence(next, 'saleNo'), sequence(first, 'saleNo') + 1);
  assert.equal(
    Number(next.body.sale.invoice.number.split('/')[2]),
    Number(first.body.sale.invoice.number.split('/')[2]) + 1
  );
});

test('simultaneous sales never sell more than the stock', async () => {
  const last = await t.makePart(t.A._id, `LAST${counter}`, 3);
  const results = await Promise.all(
    Array.from({ length: 10 }, () => sell(t.manager, { items: [line(last, 1)], payment: cash(2) }))
  );
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 201, 201, 400, 400, 400, 400, 400, 400, 400]);
  assert.equal(await stockOf(last), 0);
  assert.equal(new Set(results.filter((r) => r.status === 201).map((r) => r.body.sale.saleNo)).size, 3);
});

test('sales are audited', async () => {
  const { sale } = (await sell(t.manager, { ...customer, payment: undefined })).body;
  await t.call(t.manager, 'POST', `/sales/${sale._id}/payments`, cash(1));
  const logs = await t.model('AuditLog').find({ targetId: sale._id });
  assert.deepEqual(logs.map((l) => l.action).sort(), ['ADD_SALE_PAYMENT', 'CREATE_SALE']);
});
