const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');
const { financialYear } = require('../server/shared/numbering');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

const GSTIN = '33ABCDE1234F1Z5';
const setGst = (user, branch, body) => t.call(user, 'PATCH', `/branches/${branch._id}/gst`, body);
const issue = async (user, job) => (await t.call(user, 'POST', `/jobs/${job._id}/invoice`)).body.job;
const ready = (branch, vehicle) => t.makeJob(branch._id, vehicle, { status: 'Ready', labourCharge: 118 });

test('financial year starts on 1 April, India time', () => {
  assert.equal(financialYear(new Date('2027-03-31T18:00:00Z')), '26-27');
  assert.equal(financialYear(new Date('2027-03-31T19:00:00Z')), '27-28');
});

test('managers set GST for their own branch only; employees cannot', async () => {
  const saved = await setGst(t.manager, t.A, { number: GSTIN.toLowerCase() });
  assert.equal(saved.body.branch.gst.number, GSTIN);
  assert.equal((await setGst(t.manager, t.B, { number: GSTIN })).status, 403);
  assert.equal((await setGst(t.employee, t.A, { number: GSTIN })).status, 403);
  assert.equal((await setGst(t.manager, t.A, { number: 'ABC' })).status, 400);
  assert.equal((await setGst(t.admin, t.B, { number: GSTIN, partsRate: 5 })).status, 200);
});

test('invoice numbers are consecutive, issued once and keep their GST details', async () => {
  const [one, two] = [await ready(t.A, 'ONE'), await ready(t.A, 'TWO')];
  const first = await issue(t.employee, one);
  assert.match(first.invoice.number, /^A\/\d\d-\d\d\/0001$/);
  assert.match((await issue(t.manager, two)).invoice.number, /\/0002$/);

  await setGst(t.manager, t.A, { partsRate: 5 });
  const again = await issue(t.manager, one);
  assert.equal(again.invoice.number, first.invoice.number);
  assert.equal(again.invoice.partsRate, 18);
});

test('simultaneous prints take one number', async () => {
  const job = await ready(t.A, 'RACE');
  await Promise.all([issue(t.manager, job), issue(t.employee, job), issue(t.admin, job)]);
  const next = await issue(t.manager, await ready(t.A, 'NEXT'));
  assert.match(next.invoice.number, /\/0004$/);
});

test('no number for unfinished jobs or branches without GST', async () => {
  const open = await t.makeJob(t.A._id, 'OPEN');
  assert.equal((await issue(t.manager, open)).invoice?.number, undefined);
  const C = await t.model('Branch').create({ name: 'C', code: 'C' });
  assert.equal((await issue(t.admin, await ready(C, 'NOGST'))).invoice?.number, undefined);
});

test('a client cannot write invoice details, and extra items count towards the total', async () => {
  const job = await ready(t.A, 'EXTRA');
  await t.call(t.manager, 'PATCH', `/jobs/${job._id}`, {
    invoice: { number: 'FAKE' },
    extraItems: [{ kind: 'part', description: 'Outside mirror', qty: 2, rate: 50 }],
  });
  const saved = await t.model('JobCard').findById(job._id);
  assert.equal(saved.invoice?.number, undefined);
  assert.equal(saved.totalAmount, 218);
});
