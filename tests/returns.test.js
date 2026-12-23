const { test, before, beforeEach, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');
const { returnAmounts } = require('../server/modules/sales/refund');

let t;
before(async () => {
  t = await setup();
  await t.model('Branch').updateOne({ _id: t.A._id }, { 'gst.number': '33ABCDE1234F1Z5' });
});
after(() => t.teardown());

let part;
let counter = 0;
beforeEach(async () => {
  part = await t.makePart(t.A._id, `R${++counter}`, 10);
});

const line = (qty, extra) => ({ partId: part._id, vendorBatchId: part.vendorBatches[0]._id, qty, ...extra });
const sell = async (body) => {
  const res = await t.call(t.manager, 'POST', '/sales', {
    customerName: 'Ravi',
    customerPhone: '9876543210',
    items: [line(3, { sellingPrice: 100 })],
    ...body,
  });
  assert.equal(res.status, 201, res.body.message);
  return res.body.sale;
};
const giveBack = (user, sale, qty, extra = { refundMode: 'Cash' }) =>
  t.call(user, 'POST', `/sales/${sale._id}/returns`, { items: [line(qty)], ...extra });
const stock = async () => (await t.model('Part').findById(part._id)).totalStock;

test('partial returns of odd amounts always add up to the sale total', () => {
  let seed = 7;
  const random = (max) => (seed = (seed * 48271) % 2147483647) % max;
  for (let run = 0; run < 500; run += 1) {
    const prices = Array.from({ length: 1 + random(12) }, () => 1 + random(9999));
    const subtotal = prices.reduce((sum, price) => sum + price, 0);
    const total = subtotal - random(subtotal + 1);
    let balance = random(total + 1);
    const unpaid = balance;
    let returnedBefore = 0;
    let credited = 0;
    let reduced = 0;
    for (const returnedNow of prices) {
      const amounts = returnAmounts({ total, subtotal, returnedBefore, returnedNow, balance });
      assert.ok(amounts.value >= 0 && amounts.discountShare >= 0 && amounts.refund >= 0);
      assert.equal(amounts.balanceReduced + amounts.refund, amounts.value);
      balance -= amounts.balanceReduced;
      reduced += amounts.balanceReduced;
      credited += amounts.value;
      returnedBefore += returnedNow;
    }
    assert.equal(credited, total);
    assert.equal(reduced, unpaid);
  }
  assert.equal(returnAmounts({ total: 0, subtotal: 0, returnedBefore: 0, returnedNow: 0, balance: 0 }).value, 0);
});

test('a paid sale with a discount is returned piece by piece and refunds exactly its total', async () => {
  const sale = await sell({ discount: 100, payment: { amount: 200, mode: 'UPI' } });
  assert.equal((await giveBack(t.manager, sale, 1, {})).status, 400);

  const refunds = [];
  for (let i = 0; i < 3; i += 1) {
    const res = await giveBack(t.manager, sale, 1, { refundMode: 'Cash', reason: 'Wrong part' });
    assert.equal(res.status, 201, res.body.message);
    assert.equal(res.body.sale.balanceAmount, 0);
    assert.equal(res.body.sale.status, i < 2 ? 'Partially Returned' : 'Returned');
    refunds.push(res.body.creditNote.refundAmount);
  }
  assert.deepEqual(refunds, [66.67, 66.66, 66.67]);
  assert.equal(await stock(), 10);
  assert.equal((await giveBack(t.manager, sale, 1)).status, 400);

  const { body } = await t.call(t.employee, 'GET', `/sales/${sale._id}`);
  assert.equal(body.sale.refundedAmount, 200);
  assert.equal(body.sale.creditedAmount, 200);
  assert.equal(body.creditNotes.length, 3);
  const [note] = body.creditNotes;
  assert.match(note.number, /^A\/\d\d-\d\d\/C0001$/);
  assert.equal(note.originalNumber, sale.invoice.number);
  assert.equal(note.originalDate, sale.invoice.issuedAt);
  assert.deepEqual([note.gstin, note.partsHsn, note.partsRate], ['33ABCDE1234F1Z5', '8714', 18]);
  assert.deepEqual([note.grossAmount, note.discountShare, note.totalAmount], [100, 33.33, 66.67]);
  const log = await t.model('AuditLog').findOne({ action: 'RETURN_SALE', targetId: sale._id });
  assert.equal(log.severity, 'medium');
});

test('a return reduces the balance first and pays back only the rest', async () => {
  const sale = await sell({ payment: { amount: 150, mode: 'Cash' } });
  const first = await giveBack(t.manager, sale, 1, {});
  assert.equal(first.status, 201, first.body.message);
  assert.deepEqual(
    [first.body.creditNote.balanceReduced, first.body.creditNote.refundAmount, first.body.sale.balanceAmount],
    [100, 0, 50]
  );
  assert.equal(first.body.creditNote.refundMode, undefined);

  const second = await giveBack(t.manager, sale, 1);
  assert.deepEqual(
    [second.body.creditNote.balanceReduced, second.body.creditNote.refundAmount, second.body.sale.balanceAmount],
    [50, 50, 0]
  );
  assert.equal(second.body.sale.paymentStatus, 'Paid');
});

test('a free sale can be returned, and without GST the sale number is quoted', async () => {
  await t.model('Branch').updateOne({ _id: t.A._id }, { 'gst.number': '' });
  const sale = await sell({ items: [line(1, { sellingPrice: 0 })] });
  await t.model('Branch').updateOne({ _id: t.A._id }, { 'gst.number': '33ABCDE1234F1Z5' });
  const res = await giveBack(t.manager, sale, 1, {});
  assert.equal(res.status, 201, res.body.message);
  assert.equal(res.body.creditNote.totalAmount, 0);
  assert.equal(res.body.creditNote.originalNumber, sale.saleNo);
  assert.equal(res.body.creditNote.originalDate, sale.createdAt);
});

test('only managers of the branch and global roles can return', async () => {
  const sale = await sell({ payment: { amount: 300, mode: 'Cash' } });
  const outsider = await t.model('User').create({
    name: 'other',
    email: `other${counter}@test.in`,
    password: 'Password123',
    role: 'manager',
    branch: t.B._id,
  });
  assert.equal((await giveBack(t.employee, sale, 1)).status, 403);
  assert.equal((await giveBack(outsider, sale, 1)).status, 403);
  assert.equal(await stock(), 7);
  assert.equal((await giveBack(t.admin, sale, 1)).status, 201);
  assert.equal((await giveBack('superadmin', sale, 1)).status, 201);
  assert.equal(await stock(), 9);
});

test('bad return lines are rejected', async () => {
  const sale = await sell({ payment: { amount: 300, mode: 'Cash' } });
  const send = (items) => t.call(t.manager, 'POST', `/sales/${sale._id}/returns`, { items, refundMode: 'Cash' });
  for (const items of [
    [],
    [line(0)],
    [line(1.5)],
    [line(4)],
    [line(2), line(2)],
    [{ ...line(1), vendorBatchId: t.A._id }],
  ])
    assert.equal((await send(items)).status, 400, JSON.stringify(items));
  assert.equal(await stock(), 7);
});

test('two simultaneous returns of the same items succeed once', async () => {
  const sale = await sell({ payment: { amount: 300, mode: 'Cash' } });
  const both = await Promise.all([giveBack(t.manager, sale, 2), giveBack(t.admin, sale, 2)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [201, 400]);
  assert.equal(await stock(), 9);
  assert.equal(await t.model('CreditNote').countDocuments({ sale: sale._id }), 1);
});

test('a failed return changes nothing', async () => {
  const sale = await sell({ payment: { amount: 300, mode: 'Cash' } });
  const notes = await t.model('CreditNote').countDocuments();
  const before = (await t.model('Sale').findById(sale._id)).toObject();
  const save = mock.method(t.model('Sale').prototype, 'save', async () => {
    throw new Error('disk full');
  });
  assert.equal((await giveBack(t.manager, sale, 1)).status, 500);
  save.mock.restore();
  assert.equal(await t.model('CreditNote').countDocuments(), notes);
  assert.equal(await stock(), 7);
  assert.deepEqual((await t.model('Sale').findById(sale._id)).toObject(), before);
});
