const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { buildReport, formatReport } = require('../scripts/credit-report');

let connection, db;

// Written straight to the collections, as the live version's records look: no model adds anything
const job = (fields) => ({
  branch: branchId,
  status: 'Delivered',
  paymentMode: 'Cash',
  totalAmount: 500,
  paidAmount: 0,
  balanceAmount: 500,
  paymentHistory: [],
  serviceInDate: new Date('2026-06-15T10:00:00Z'),
  customerName: 'Secret Customer',
  customerPhone: '9876543210',
  vehicleNumber: 'TN45SECRET',
  ...fields,
});
const branchId = new mongoose.Types.ObjectId();
const paid = (amount, mode) => ({ paidAmount: amount, paymentHistory: [{ amount, mode }] });

before(async () => {
  connection = await mongoose
    .createConnection(process.env.TEST_MONGO_URI, { dbName: `bmsreport_${process.pid}_${Date.now()}` })
    .asPromise();
  db = connection.db;
  await db.collection('branches').insertOne({ _id: branchId, code: 'TRY', name: 'Trichy' });
  await db.collection('jobcards').insertMany([
    job(), // delivered, nothing recorded
    job({ paymentMode: 'UPI', balanceAmount: 200, ...paid(300, 'UPI') }), // delivered, part paid
    job({ paymentMode: 'UPI', balanceAmount: 0, ...paid(500, 'UPI') }), // settled: not reported
    job({ paymentMode: 'Credit' }),
    job({ paymentMode: 'Credit', creditCollected: true }),
    job({ paymentMode: 'Credit', status: 'Cancelled' }), // not reported
    job({ balanceAmount: 0, ...paid(500, 'Credit') }), // whole bill "paid" as Credit
    job({ paymentMode: 'Credit', balanceAmount: 400, ...paid(100, 'Credit') }),
    job({ status: 'Ready', totalAmount: 150, balanceAmount: 150 }),
    job({ balanceAmount: undefined, paidAmount: undefined }),
  ]);
});

after(async () => {
  await db.dropDatabase();
  await connection.close();
});

const sum = ({ count, amount }) => [count, amount];

test('counts the records the new version would read differently', async () => {
  const report = await buildReport(db);
  assert.equal(report.jobs, 10);
  assert.deepEqual(sum(report.deliveredNothingPaid), [1, 500]);
  assert.deepEqual(sum(report.deliveredPartPaid), [1, 200]);
  assert.deepEqual(sum(report.creditOwing), [3, 1400]);
  assert.deepEqual(sum(report.creditMarkedCollected), [1, 500]);
  assert.deepEqual(sum(report.creditEntriesFullBill), [1, 500]);
  assert.deepEqual(sum(report.creditEntriesPartBill), [1, 100]);
  assert.deepEqual(sum(report.openWithBalance), [1, 150]);
  assert.deepEqual(sum(report.noBalanceField), [1, 500]);
  assert.deepEqual(report.deliveredNothingPaid.rows, [
    { branch: 'TRY', month: '2026-06', mode: 'Cash', count: 1, amount: 500 },
  ]);
});

test('prints totals only, never customers or vehicles', async () => {
  const text = formatReport(await buildReport(db));
  assert.match(text, /TRY\s+2026-06/);
  assert.doesNotMatch(text, /Secret|9876543210|TN45/);
});

test('refuses an empty database, which usually means the name is missing from the address', async () => {
  await assert.rejects(buildReport(connection.useDb(`${db.databaseName}_none`).db), /No job cards/);
});
