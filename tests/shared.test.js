const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');
const { withTransaction, afterCommit } = require('../server/shared/transaction');
const { nextSaleNumber, createWithRetry } = require('../server/shared/numbering');
const { pageParams, searchFilter, pageOf } = require('../server/shared/paginate');
const { resolveItems } = require('../server/shared/stock');
const { MongoStore } = require('../server/middleware/rateLimiter');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

const vendors = (name) => t.model('Vendor').countDocuments({ name });
const fail = () => {
  throw new Error('stop');
};

test('a failed transaction leaves nothing, including what nested calls wrote', async () => {
  const ran = [];
  await assert.rejects(
    withTransaction(async () => {
      await t.model('Vendor').create({ name: 'outer' });
      await withTransaction(() => t.model('Vendor').create({ name: 'inner' }));
      afterCommit(() => ran.push('dropped'));
      fail();
    }),
    /stop/
  );
  assert.equal((await vendors('outer')) + (await vendors('inner')), 0);
  assert.deepEqual(ran, []);
});

test('after-commit work runs in order once the data is saved', async () => {
  const seen = [];
  const result = await withTransaction(async () => {
    await t.model('Vendor').create({ name: 'kept' });
    await afterCommit(async () => seen.push(await vendors('kept')));
    await afterCommit(fail);
    await withTransaction(() => afterCommit(() => seen.push('nested')));
    assert.deepEqual(seen, []);
    return 'done';
  });
  assert.equal(result, 'done');
  assert.deepEqual(seen, [1, 'nested']);
});

test('after-commit work outside a transaction runs at once', async () => {
  assert.equal(await afterCommit(async () => 'now'), 'now');
});

test('concurrent numbers are unique and have no gaps', async () => {
  const next = () => withTransaction(() => nextSaleNumber('A', t.A._id));
  await assert.rejects(
    withTransaction(async () => {
      await nextSaleNumber('A', t.A._id);
      fail();
    })
  );
  const numbers = await Promise.all(Array.from({ length: 10 }, next));
  const sequence = numbers.map((n) => Number(n.split('-').pop())).sort((a, b) => a - b);
  assert.deepEqual(sequence, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('a clashing booking reference is retried', async () => {
  const Booking = t.model('Booking');
  const details = { branch: t.A._id, customerName: 'c', customerPhone: '9876543210', preferredDate: new Date() };
  const first = await Booking.create(details);
  const [, date, sequence] = first.bookingRef.split('-');
  const taken = `BK-${date}-${String(Number(sequence) + 1).padStart(4, '0')}`;
  await Booking.collection.insertOne({ bookingRef: taken });

  const second = await createWithRetry(() => Booking.create(details), 'bookingRef');
  assert.ok(second.bookingRef > taken);
});

test('page numbers and limits are clamped', () => {
  assert.deepEqual(pageParams({}), { page: 1, limit: 25, skip: 0 });
  assert.deepEqual(pageParams({ page: '3', limit: '500' }), { page: 3, limit: 100, skip: 200 });
  assert.deepEqual(pageParams({ page: '-2', limit: '-1' }), { page: 1, limit: 1, skip: 0 });
  assert.deepEqual(pageOf({ page: 2, limit: 10 }, 21, [1, 2]), { count: 2, total: 21, page: 2, pages: 3 });
});

test('search text is matched literally, and empty or non-text is ignored', () => {
  const [condition] = searchFilter('  a.b( ', ['name']).$or;
  assert.ok(condition.name.test('xA.B(y'));
  assert.ok(!condition.name.test('aXb('));
  for (const search of [undefined, '', '   ', ['a'], { $ne: null }]) assert.deepEqual(searchFilter(search, ['n']), {});
});

test('sale items are filled from their batch and duplicates merged', async () => {
  const part = await t.makePart(t.A._id, 'R1');
  const item = { partId: String(part._id), vendorBatchId: String(part.vendorBatches[0]._id), qty: 2 };
  const [line, ...rest] = await resolveItems([item, { ...item, qty: '3' }, {}], t.A._id);
  assert.equal(rest.length, 0);
  assert.deepEqual([line.partNumber, line.partName, line.sellingPrice, line.qty], ['R1', 'R1', 2, 5]);
  assert.equal((await t.model('Part').findById(part._id)).totalStock, 10);

  const rejects = (items, branch, message) => assert.rejects(resolveItems(items, branch), { message });
  await rejects([item], t.B._id, 'Spare parts must belong to the job branch.');
  await rejects([{ ...item, qty: 0 }], t.A._id, 'Quantity must be at least 1.');
  await rejects(
    [{ ...item, vendorBatchId: String(t.A._id) }],
    t.A._id,
    'Selected vendor batch is no longer available for part R1.'
  );
  await rejects([{ ...item, partId: String(t.A._id) }], t.A._id, 'Part not found.');
});

test('a sale derives its amounts and status', async () => {
  const Sale = t.model('Sale');
  const item = { partId: t.A._id, vendorBatchId: t.A._id, sellingPrice: 99.99, qty: 3 };
  const sale = await Sale.create({
    branch: t.A._id,
    items: [item],
    discount: 9.97,
    paymentHistory: [{ amount: 100, mode: 'Cash' }],
  });
  assert.match(sale.saleNo, /^CS-A-\d{8}-\d{4}$/);
  assert.deepEqual([sale.subtotal, sale.totalAmount, sale.balanceAmount], [299.97, 290, 190]);
  assert.deepEqual([sale.paymentStatus, sale.status], ['Partial', 'Completed']);

  sale.items[0].returnedQty = 3;
  sale.creditedAmount = 190;
  sale.refundedAmount = 100;
  await sale.save();
  assert.deepEqual([sale.balanceAmount, sale.status], [100, 'Returned']);
  await assert.rejects(Sale.create({ branch: t.A._id, items: [item], discount: 300 }), /Discount cannot exceed/);
});

test('the rate limit store counts, resets expired windows and gives back hits', async () => {
  const store = new MongoStore('test:');
  store.init({ windowMs: 60000 });
  assert.equal((await store.increment('k')).totalHits, 1);
  const second = await store.increment('k');
  assert.equal(second.totalHits, 2);
  assert.ok(second.resetTime > new Date());
  await store.decrement('k');
  assert.equal((await store.increment('k')).totalHits, 2);

  await t.model('RateLimit').updateOne({ _id: 'test:k' }, { expiresAt: new Date(Date.now() - 1000) });
  assert.equal((await store.increment('k')).totalHits, 1);
  await store.resetKey('k');
  assert.equal((await store.increment('k')).totalHits, 1);
});
