const { test } = require('node:test');
const assert = require('node:assert/strict');

// gst.ts is loaded directly, which needs a Node version that strips types (22.18+)
const skip = !process.features.typescript;
const load = () => import('../client/src/shared/utils/gst.ts');
const line = (price, rate = 18, hsn = 'P', qty = 1) => ({ description: 'x', hsn, rate, qty, price });

test('tax is taken out of inclusive prices', { skip }, async () => {
  const { billTotals } = await load();
  const { rows, total } = billTotals([line(118)], 0);
  assert.equal(total, 118);
  assert.deepEqual(rows, [{ hsn: 'P', rate: 18, taxable: 100, cgst: 9, sgst: 9 }]);
});

test('discounted rows still add up exactly to the total', { skip }, async () => {
  const { billTotals } = await load();
  const { rows, total } = billTotals([line(99.99, 18, 'P', 3), line(250, 5, 'L')], 37.35);
  const sum = rows.reduce((s, r) => s + Math.round((r.taxable + r.cgst + r.sgst) * 100), 0);
  assert.equal(total, 512.62);
  assert.equal(sum, 51262);
  assert.ok(rows.every((r) => r.cgst === r.sgst));
});

test('amounts are written in the Indian system', { skip }, async () => {
  const { amountInWords } = await load();
  assert.equal(amountInWords(0), 'Rupees Zero Only');
  assert.equal(
    amountInWords(12345678.5),
    'Rupees One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight and Fifty Paise Only'
  );
});
