const { test, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');
const jobsService = require('../server/modules/jobs/jobs.service');
const { withTransaction } = require('../server/shared/transaction');

let t, outsider, partA, partB;
before(async () => {
  t = await setup();
  outsider = await t.model('User').create({
    name: 'outsider',
    email: 'outsider@test.in',
    password: 'Password123',
    role: 'manager',
    branch: t.B._id,
  });
  partA = await t.makePart(t.A._id, 'A1', 100);
  partB = await t.makePart(t.B._id, 'B1', 100);
});
after(() => t.teardown());

const JobCard = () => t.model('JobCard');
const stockOf = async (part) => (await t.model('Part').findById(part._id)).totalStock;
const spare = (part, qty, extra = {}) => ({
  partId: part._id,
  vendorBatchId: part.vendorBatches[0]._id,
  qty,
  ...extra,
});
const newJob = (user, body = {}) =>
  t.call(user, 'POST', '/jobs', { vehicleNumber: 'V1', brand: 'x', mechanic: 'm', ...body });
const unpaidJob = (vehicle, extra = {}) => t.makeJob(t.A._id, vehicle, { labourCharge: 100, ...extra });
const pay = (user, job, body) => t.call(user, 'POST', `/jobs/${job._id}/payment`, body);
const snapshot = async () => ({
  jobs: await JobCard().find().sort({ _id: 1 }).lean(),
  parts: await t.model('Part').find().sort({ _id: 1 }).lean(),
  counters: await t.model('Counter').find().sort({ _id: 1 }).lean(),
});

test('create takes stock and ignores fields a client may not set', async () => {
  const before = await stockOf(partA);
  const res = await newJob(t.employee, {
    branch: t.B._id,
    sparesUsed: [spare(partA, 2, { sellingPrice: 999 })],
    jobNo: 'FAKE',
    invoice: { number: 'FAKE' },
    paymentHistory: [{ amount: 500, mode: 'Cash' }],
    stockReturned: true,
    createdBy: t.admin._id,
  });
  assert.equal(res.status, 201);
  const { job } = res.body;
  assert.equal(job.branch.code, 'A');
  assert.match(job.jobNo, /^JC-A-/);
  assert.equal(job.invoice?.number, undefined);
  assert.deepEqual(job.paymentHistory, []);
  assert.equal(job.stockReturned, false);
  assert.equal(job.createdBy, String(t.employee._id));
  assert.equal(job.sparesUsed[0].sellingPrice, 2);
  assert.equal(await stockOf(partA), before - 2);
});

test('employees cannot create or update a job as Delivered', async () => {
  assert.equal((await newJob(t.employee, { status: 'Delivered' })).status, 403);
  const job = await unpaidJob('DEL');
  assert.equal((await t.call(t.employee, 'PATCH', `/jobs/${job._id}`, { status: 'Delivered' })).status, 403);
  assert.equal((await newJob(t.manager, { status: 'Delivered' })).status, 201);
});

test('create needs a branch from global roles and rejects foreign or inactive parts', async () => {
  assert.equal((await newJob(t.admin)).status, 400);
  assert.equal((await newJob('superadmin')).status, 400);
  assert.equal((await newJob('superadmin', { branch: t.B._id, sparesUsed: [spare(partB, 1)] })).status, 201);
  assert.equal((await newJob(t.manager, { sparesUsed: [spare(partB, 1)] })).status, 400);

  const gone = await t.makePart(t.A._id, 'GONE');
  await t.model('Part').updateOne({ _id: gone._id }, { isActive: false });
  assert.equal((await newJob(t.manager, { sparesUsed: [spare(gone, 1)] })).status, 400);
  const job = await unpaidJob('GONE');
  const added = await t.call(t.manager, 'POST', `/jobs/${job._id}/spares`, { sparesUsed: [spare(gone, 1)] });
  assert.equal(added.status, 400);
  assert.equal((await t.call(t.manager, 'PATCH', `/jobs/${job._id}`, { sparesUsed: [spare(gone, 1)] })).status, 400);
  assert.equal(await stockOf(gone), 10);
});

test('adding spares merges lines and rejects an empty list', async () => {
  const job = await unpaidJob('ADD');
  const add = (sparesUsed) => t.call(t.employee, 'POST', `/jobs/${job._id}/spares`, { sparesUsed });
  const before = await stockOf(partA);
  await add([spare(partA, 1)]);
  const res = await add([spare(partA, 2)]);
  assert.equal(res.body.job.sparesUsed.length, 1);
  assert.equal(res.body.job.sparesUsed[0].qty, 3);
  assert.equal(await stockOf(partA), before - 3);
  for (const empty of [[], [{ qty: 1 }], undefined, { length: 1 }]) assert.equal((await add(empty)).status, 400);
});

test('payments are limited to the balance and set the payment mode', async () => {
  const job = await unpaidJob('PAY', { paymentMode: 'Credit' });
  assert.equal((await pay(t.manager, job, { amount: 10, mode: 'Credit' })).status, 400);
  assert.equal((await pay(t.manager, job, { amount: -1, mode: 'Cash' })).status, 400);
  assert.equal((await pay(t.manager, job, { amount: 101, mode: 'Cash' })).status, 400);
  const res = await pay(t.employee, job, { amount: 40, mode: 'UPI' });
  assert.equal(res.status, 200);
  assert.equal(res.body.job.balanceAmount, 60);
  const last = await pay('superadmin', job, { amount: 60, mode: 'Card' });
  assert.equal(last.body.job.paymentStatus, 'Paid');
});

test('a credit job stays credit until nothing is owed, then takes the last mode', async () => {
  const job = await unpaidJob('OWES', { paymentMode: 'Credit' });
  const part = await pay(t.manager, job, { amount: 40, mode: 'Cash' });
  assert.equal(part.body.job.paymentMode, 'Credit');
  const last = await pay(t.manager, job, { amount: 60, mode: 'UPI' });
  assert.equal(last.body.job.paymentMode, 'UPI');
});

test('a job that is not credit takes the mode of each payment', async () => {
  const job = await unpaidJob('MODE');
  assert.equal((await pay(t.manager, job, { amount: 40, mode: 'UPI' })).body.job.paymentMode, 'UPI');
});

test('two simultaneous payments cannot exceed the balance', async () => {
  const job = await unpaidJob('RACE');
  const results = await Promise.all([1, 2].map(() => pay(t.manager, job, { amount: 70, mode: 'Cash' })));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
  assert.equal((await JobCard().findById(job._id)).paidAmount, 70);
});

test('a cancelled job takes no payment', async () => {
  const job = await unpaidJob('NOPE', { status: 'Cancelled' });
  assert.equal((await pay(t.manager, job, { amount: 10, mode: 'Cash' })).status, 400);
});

test('ten simultaneous prints give one number and jobs are numbered without gaps', async () => {
  await t.model('Branch').updateOne({ _id: t.A._id }, { 'gst.number': '33ABCDE1234F1Z5' });
  const ready = (vehicle) => unpaidJob(vehicle, { status: 'Ready' });
  const print = (job) => t.call(t.manager, 'POST', `/jobs/${job._id}/invoice`);

  const one = await ready('PRINT');
  const same = await Promise.all(Array.from({ length: 10 }, () => print(one)));
  assert.deepEqual([...new Set(same.map((r) => r.body.job.invoice.number.slice(-4)))], ['0001']);

  const others = await Promise.all(['P2', 'P3', 'P4', 'P5'].map(ready));
  const numbers = (await Promise.all(others.map(print))).map((r) => r.body.job.invoice.number.slice(-4));
  assert.deepEqual(numbers.sort(), ['0002', '0003', '0004', '0005']);
});

test('a failed write leaves every document unchanged', async () => {
  const job = (await newJob(t.manager, { sparesUsed: [spare(partA, 2)], status: 'Ready' })).body.job;
  const before = await snapshot();
  const fail = () => {
    throw new Error('boom');
  };
  const attempts = [
    ['save', () => newJob(t.manager, { sparesUsed: [spare(partA, 1)] })],
    ['save', () => t.call(t.manager, 'PATCH', `/jobs/${job._id}`, { sparesUsed: [spare(partA, 5)] })],
    ['save', () => t.call(t.manager, 'POST', `/jobs/${job._id}/spares`, { sparesUsed: [spare(partA, 1)] })],
    ['deleteOne', () => t.call(t.manager, 'DELETE', `/jobs/${job._id}`)],
    ['updateOne', () => t.call(t.manager, 'POST', `/jobs/${job._id}/invoice`)],
  ];
  for (const [method, attempt] of attempts) {
    const target = method === 'updateOne' ? JobCard() : JobCard().prototype;
    const mocked = mock.method(target, method, fail);
    assert.equal((await attempt()).status, 500);
    mocked.mock.restore();
    assert.deepEqual(await snapshot(), before);
  }
});

test('createJob joins the caller transaction', async () => {
  const before = await snapshot();
  const ctx = { user: t.manager };
  await assert.rejects(
    withTransaction(async () => {
      await jobsService.createJob(ctx, {
        vehicleNumber: 'TX',
        brand: 'x',
        mechanic: 'm',
        sparesUsed: [spare(partA, 1)],
      });
      throw new Error('boom');
    }),
    /boom/
  );
  assert.deepEqual(await snapshot(), before);
});

test('the list is paged, searchable and filtered within the branch', async () => {
  await JobCard().deleteMany({});
  await unpaidJob('LIST1', { customerName: 'Ravi (Trichy)', mechanic: 'Kumar' });
  await unpaidJob('LIST2', { labourCharge: 0 });
  await t.makeJob(t.B._id, 'LIST3', { customerName: 'Ravi' });
  const list = async (user, query) => (await t.call(user, 'GET', `/jobs?${query}`)).body;

  const first = await list(t.manager, 'limit=1');
  assert.deepEqual([first.count, first.total, first.page, first.pages], [1, 2, 1, 2]);
  const second = await list(t.manager, 'limit=1&page=2');
  assert.notEqual(first.jobs[0]._id, second.jobs[0]._id);

  assert.equal((await list(t.manager, `branch=${t.B._id}`)).total, 2);
  assert.equal((await list(t.employee, 'search=ravi')).total, 1);
  assert.equal((await list(t.admin, 'search=ravi')).total, 2);
  assert.equal((await list('superadmin', `branch=${t.B._id}`)).total, 1);
  assert.equal((await list(t.manager, 'search=(trichy')).total, 1);
  assert.equal((await list(t.manager, 'mechanic=(')).total, 0);
  assert.equal((await list(t.manager, 'vehicle=list1')).total, 1);
  assert.equal((await list(t.manager, 'vehicle=.*')).total, 0);
  assert.equal((await list(t.manager, 'paymentStatus=Paid')).total, 1);
  assert.equal((await list(t.manager, 'status[a]=b&vehicle[a]=b&search[a]=b')).total, 2);
});

const track = async (query) => {
  const res = await fetch(`${t.url}/api/public/track?${query}`);
  return { status: res.status, body: await res.json() };
};

test('public tracking needs the vehicle and phone number to match', async () => {
  await t.makeJob(t.A._id, 'TRACK1', { customerPhone: '+91 98765 11111', customerName: 'Ravi' });
  await t.makeJob(t.A._id, 'TRACK1', { customerPhone: '9876522222' });
  await t.makeJob(t.A._id, 'TRACK2');

  for (const query of ['vehicle=track1', 'phone=9876511111', '', 'vehicle=track1&phone=none'])
    assert.equal((await track(query)).status, 400, query);
  for (const query of ['vehicle=track1&phone=9876500000', 'vehicle=nope&phone=9876511111', 'vehicle=track2&phone=1'])
    assert.equal((await track(query)).status, 404, query);

  const { status, body } = await track('vehicle=track1&phone=9876511111');
  assert.equal(status, 200);
  assert.equal(body.jobs.length, 1);
  for (const hidden of ['paymentStatus', 'customerPhone', 'customerName', 'totalAmount'])
    assert.equal(hidden in body.jobs[0], false, hidden);
  assert.equal(body.jobs[0].branch.name, 'A');
});

test('public tracking and lookup cope with query values that are not text', async () => {
  for (const query of ['vehicle[a]=b&phone=1', 'phone[a]=b&vehicle=list1'])
    assert.equal((await track(query)).status, 400, query);
  assert.equal((await t.call(t.manager, 'GET', '/jobs/vehicle-lookup?vehicle[a]=b')).status, 400);
  assert.equal((await t.call('superadmin', 'GET', '/jobs/vehicle-lookup?vehicle=list3')).body.found, true);
});

test('another branch cannot touch a job', async () => {
  const job = await unpaidJob('LOCKED', { status: 'Ready' });
  const url = `/jobs/${job._id}`;
  const attempts = [
    ['GET', url],
    ['PATCH', url, { workDone: 'x' }],
    ['DELETE', url],
    ['POST', `${url}/spares`, { sparesUsed: [spare(partB, 1)] }],
    ['POST', `${url}/invoice`],
    ['POST', `${url}/payment`, { amount: 1, mode: 'Cash' }],
  ];
  for (const attempt of attempts) assert.equal((await t.call(outsider, ...attempt)).status, 403, attempt.join(' '));
  assert.equal((await t.call('superadmin', 'GET', url)).status, 200);
  assert.equal((await t.call('superadmin', 'DELETE', url)).status, 200);
});

test('an employee delete only asks for approval', async () => {
  const job = await unpaidJob('ASK');
  const res = await t.call(t.employee, 'DELETE', `/jobs/${job._id}`, { reason: 'duplicate' });
  assert.equal(res.status, 202);
  assert.ok(await JobCard().exists({ _id: job._id }));
  const request = await t.model('ApprovalRequest').findOne({ targetId: job._id });
  assert.equal(request.reason, 'duplicate');
  // The admin and the branch's manager
  assert.equal(await t.model('Notification').countDocuments({ relatedId: String(request._id) }), 2);
});
