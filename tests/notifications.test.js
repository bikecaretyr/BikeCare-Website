const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
  const book = (branch, status = 'Pending') =>
    t.model('Booking').create({
      branch,
      status,
      customerName: 'c',
      customerPhone: '9876543210',
      preferredDate: new Date(),
    });
  await book(t.A._id);
  await book(t.A._id, 'Confirmed');
  await book(t.B._id);
  await book(t.B._id);

  const request = (branch, extra = {}) =>
    t.model('ApprovalRequest').create({
      type: 'job_delete',
      requestedBy: t.employee._id,
      branch,
      targetModel: 'JobCard',
      targetId: t.shared._id,
      ...extra,
    });
  await request(t.A._id);
  await request(t.A._id, { adminSeen: true }); // still waiting, so still counted
  await request(t.B._id);

  for (let i = 0; i < 22; i++) {
    await t
      .model('Notification')
      .create({ recipient: t.manager._id, type: 'system', title: `n${i}`, message: 'm', isRead: i === 0 });
  }
});
after(() => t.teardown());

const summary = async (user) => (await t.call(user, 'GET', '/notifications/summary')).body;

test('summary holds the latest notifications and the counts of the branch', async () => {
  const body = await summary(t.manager);
  assert.equal(body.unreadCount, 21);
  assert.equal(body.notifications.length, 20);
  assert.equal(body.notifications[0].title, 'n21');
  assert.equal(body.pendingApprovals, 2);
  assert.equal(body.pendingBookings, 1);
  assert.equal((await t.call(t.manager, 'GET', '/approvals/count')).body.count, body.pendingApprovals);
});

test('employees get no approval count and see only their own notifications', async () => {
  const body = await summary(t.employee);
  assert.deepEqual([body.unreadCount, body.notifications, body.pendingApprovals, body.pendingBookings], [0, [], 0, 1]);
});

test('admin and superadmin count every branch; the superadmin has no notifications', async () => {
  for (const user of [t.admin, 'superadmin']) {
    const body = await summary(user);
    assert.equal(body.pendingApprovals, 3);
    assert.equal(body.pendingBookings, 3);
    assert.deepEqual(body.notifications, []);
  }
  assert.equal((await t.call('superadmin', 'PATCH', '/notifications/read')).status, 200);
});

test('nobody else can mark a notification read', async () => {
  const note = await t.model('Notification').findOne({ recipient: t.manager._id, isRead: false });
  await t.call(t.employee, 'PATCH', `/notifications/${note._id}`);
  await t.call(t.employee, 'PATCH', '/notifications/read');
  assert.equal((await summary(t.manager)).unreadCount, 21);
  await t.call(t.manager, 'PATCH', `/notifications/${note._id}`);
  assert.equal((await summary(t.manager)).unreadCount, 20);
});
