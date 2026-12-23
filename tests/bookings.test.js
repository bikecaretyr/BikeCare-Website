const { test, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const email = require('../server/shared/email');
const { setup } = require('./helpers');

let t, sent;
before(async () => {
  sent = mock.method(email, 'sendEmail', async () => {});
  t = await setup();
});
after(() => t.teardown());

let phone = 9000000000;
const details = (extra = {}) => ({
  customerName: 'Ravi',
  customerPhone: String(phone++),
  preferredDate: '2027-01-05',
  branchId: t.A._id,
  ...extra,
});
const submit = async (body) => {
  const res = await fetch(`${t.url}/api/public/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};
const makeBooking = (extra = {}) =>
  t.model('Booking').create({
    branch: t.A._id,
    customerName: 'Ravi',
    customerPhone: '9876543210',
    preferredDate: new Date(),
    ...extra,
  });
const convert = (user, booking, body = {}) => t.call(user, 'POST', `/bookings/${booking._id}/convert`, body);
const reload = (booking) => t.model('Booking').findById(booking._id);
const jobCount = () => t.model('JobCard').countDocuments();

test('a public booking keeps only the allowed fields', async () => {
  const res = await submit(
    details({ status: 'Confirmed', adminNote: 'x', bookingRef: 'MINE', convertedToJobCard: t.A._id })
  );
  assert.equal(res.status, 201, res.body.message);
  const saved = await t.model('Booking').findOne({ bookingRef: res.body.bookingRef });
  assert.deepEqual([saved.status, saved.adminNote, saved.convertedToJobCard], ['Pending', undefined, null]);
});

test('a public booking needs the required fields, a real date and an active branch', async () => {
  const closed = await t.model('Branch').create({ name: 'Closed', code: 'X', isActive: false });
  const cases = [
    [{ customerName: '' }, 'Name, phone, preferred date and branch are required.'],
    [{ preferredDate: 'soon' }, 'Provide a valid preferred date.'],
    [{ customerEmail: 'a@x.in, b@x.in' }, 'Provide a valid email address.'],
    [{ branchId: closed._id }, 'Selected branch is not available.'],
  ];
  for (const [extra, message] of cases) {
    const res = await submit(details(extra));
    assert.deepEqual([res.status, res.body.message], [400, message]);
  }
});

const confirmation = (booking) => t.call(t.manager, 'PATCH', `/bookings/${booking._id}`, { status: 'Confirmed' });
const submitted = async (body) => {
  const res = await submit(body);
  assert.equal(res.status, 201, res.body.message);
  return t.model('Booking').findOne({ bookingRef: res.body.bookingRef });
};

test('mail goes out only when staff confirm, once, with what the public typed escaped', async () => {
  const before = sent.mock.callCount();
  const typed = { customerName: '<a href="x">Tom & co</a>', vehicleNumber: '"q"', customerEmail: 'A@Test.in' };
  const booking = await submitted(details(typed));
  assert.equal(sent.mock.callCount(), before);

  assert.equal((await confirmation(booking)).status, 200);
  assert.equal((await confirmation(booking)).status, 200);
  assert.equal(sent.mock.callCount(), before + 1);
  const [{ to, html }] = sent.mock.calls.at(-1).arguments;
  assert.equal(to, 'a@test.in');
  assert.ok(html.includes('Tom &amp; co') && html.includes('&quot;Q&quot;'));
  assert.ok(!html.includes('<a href'));
});

test('a mail that fails does not stop the confirmation', async () => {
  const booking = await submitted(details({ customerEmail: 'a@test.in' }));
  sent.mock.mockImplementationOnce(async () => {
    throw new Error('mail down');
  });
  assert.equal((await confirmation(booking)).status, 200);
});

test('over-long booking text is refused', async () => {
  for (const extra of [{ customerName: 'x'.repeat(81) }, { serviceNote: 'x'.repeat(501) }])
    assert.equal((await submit(details(extra))).status, 400);
});

test('bookings that arrive together get different references', async () => {
  const results = await Promise.all(Array.from({ length: 10 }, () => submit(details())));
  assert.deepEqual([...new Set(results.map((r) => r.status))], [201]);
  assert.equal(new Set(results.map((r) => r.body.bookingRef)).size, 10);
});

test('the list is paged, searchable and limited to the branch', async () => {
  await t.model('Booking').deleteMany();
  const first = await makeBooking({ customerName: 'Anil (old)', vehicleNumber: 'TN45AB1' });
  await makeBooking({ customerName: 'Bala', status: 'Confirmed' });
  await makeBooking({ customerName: 'Chitra' });
  await makeBooking({ customerName: 'Other', branch: t.B._id });
  const list = async (user, query) => (await t.call(user, 'GET', `/bookings${query}`)).body;
  const names = (body) => body.bookings.map((b) => b.customerName);

  const page = await list(t.manager, `?limit=2&page=2&branch=${t.B._id}`);
  assert.deepEqual([page.count, page.total, page.page, page.pages], [1, 3, 2, 2]);
  assert.deepEqual(names(page), ['Anil (old)']);
  for (const search of [first.bookingRef, 'anil (', 'tn45ab1'])
    assert.deepEqual(names(await list(t.employee, `?search=${encodeURIComponent(search)}`)), ['Anil (old)'], search);
  assert.deepEqual(names(await list(t.manager, '?status=Confirmed')), ['Bala']);
  assert.equal((await list(t.admin, '')).total, 4);
  assert.deepEqual(names(await list(t.admin, `?branch=${t.B._id}`)), ['Other']);
  assert.equal((await list('superadmin', '')).total, 4);
});

test('a booking is updated only within its branch', async () => {
  const own = await makeBooking();
  const other = await makeBooking({ branch: t.B._id });
  const confirm = (user, booking) => t.call(user, 'PATCH', `/bookings/${booking._id}`, { status: 'Confirmed' });
  assert.equal((await confirm(t.employee, other)).status, 403);
  assert.equal((await confirm(t.manager, other)).status, 403);
  assert.equal((await confirm(t.manager, own)).status, 200);
  assert.equal(String((await reload(own)).confirmedBy), String(t.manager._id));
  assert.equal((await confirm('superadmin', other)).status, 200);
  assert.equal((await reload(other)).confirmedBy, null);
});

test('conversion fills the gaps from the booking and keeps its branch', async () => {
  const booking = await makeBooking({ vehicleNumber: 'TN1', vehicleModel: 'Pulsar', serviceNote: 'noise' });
  const res = await convert(t.admin, booking, { brand: 'Bajaj', customerName: '', branch: t.B._id });
  assert.equal(res.status, 201, res.body.message);
  const job = await t.model('JobCard').findById(res.body.job._id);
  assert.deepEqual(
    [job.vehicleNumber, job.brand, job.model, job.customerName, job.complaint, job.mechanic, String(job.branch)],
    ['TN1', 'Bajaj', 'Pulsar', 'Ravi', 'noise', 'Unassigned', String(t.A._id)]
  );
  const saved = await reload(booking);
  assert.deepEqual([saved.status, String(saved.convertedToJobCard)], ['Completed', String(job._id)]);
});

test('a bare booking converts with the defaults, also by the superadmin', async () => {
  const res = await convert('superadmin', await makeBooking({ branch: t.B._id }));
  assert.equal(res.status, 201, res.body.message);
  const { vehicleNumber, brand, mechanic } = res.body.job;
  assert.deepEqual([vehicleNumber, brand, mechanic], ['PENDING', 'Other', 'Unassigned']);
});

test("rejected, cancelled and other branches' bookings are not converted", async () => {
  const jobs = await jobCount();
  for (const status of ['Rejected', 'Cancelled'])
    assert.equal((await convert(t.manager, await makeBooking({ status }))).status, 400, status);
  assert.equal((await convert(t.employee, await makeBooking({ branch: t.B._id }))).status, 403);
  assert.equal(await jobCount(), jobs);
});

test('two simultaneous conversions create one job', async () => {
  const booking = await makeBooking();
  const jobs = await jobCount();
  const results = await Promise.all([convert(t.manager, booking), convert(t.employee, booking)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await jobCount(), jobs + 1);
});

test('a conversion that fails leaves no job and the booking unchanged', async () => {
  const booking = await makeBooking();
  const jobs = await jobCount();
  const save = mock.method(t.model('Booking').prototype, 'save', async () => {
    throw new Error('save failed');
  });
  const res = await convert(t.manager, booking);
  save.mock.restore();
  assert.equal(res.status, 500);
  assert.equal(await jobCount(), jobs);
  const saved = await reload(booking);
  assert.deepEqual([saved.status, saved.convertedToJobCard], ['Pending', null]);
});

test('converting a booking nobody confirmed mails the customer, once', async () => {
  const mailed = async (extra) => {
    const booking = await makeBooking({ customerEmail: 'a@test.in', ...extra });
    const before = sent.mock.callCount();
    assert.equal((await convert(t.employee, booking)).status, 201);
    assert.equal((await convert(t.employee, booking)).status, 409);
    return sent.mock.callCount() - before;
  };
  assert.equal(await mailed({}), 1);
  assert.equal(await mailed({ status: 'Confirmed' }), 0);
  assert.equal(await mailed({ customerEmail: undefined }), 0);
});
