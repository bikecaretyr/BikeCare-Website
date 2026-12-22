const { test } = require('node:test');
const assert = require('node:assert/strict');
const server = require('../server/modules/sales/refund');

// refund.ts is loaded directly, which needs a Node version that strips types (22.18+)
const skip = !process.features.typescript;
const load = () => import('../client/src/features/sales/refund.ts');

// Seeded, so a failure can be repeated
const randomFrom = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

test('client and server work out the same refund', { skip }, async () => {
  const { returnAmounts } = await load();
  const random = randomFrom(1234);
  const upTo = (max) => Math.floor(random() * (max + 1));

  for (let i = 0; i < 20000; i++) {
    const subtotal = upTo(5_000_000);
    const total = subtotal - upTo(subtotal);
    const returnedBefore = upTo(subtotal);
    const returnedNow = upTo(subtotal - returnedBefore);
    const sums = { total, subtotal, returnedBefore, returnedNow, balance: upTo(total) };
    assert.deepEqual(returnAmounts(sums), server.returnAmounts(sums), JSON.stringify(sums));
  }
});

test('the estimate is made in paise from the sale lines', { skip }, async () => {
  const { estimateReturn, lineKey } = await load();
  const item = { partId: 'p', vendorBatchId: 'b', sellingPrice: 149.5, qty: 3, returnedQty: 1 };
  const sale = { items: [item], subtotal: 448.5, totalAmount: 438.5, balanceAmount: 100 };
  const estimate = estimateReturn(sale, { [lineKey(item)]: 2 });
  assert.deepEqual(estimate, { value: 292.33, balanceReduced: 100, refund: 192.33 });
});
