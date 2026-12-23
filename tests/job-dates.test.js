const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
  const at = { BEFORE: '2027-03-09T18:00:00Z', EARLY: '2027-03-09T19:00:00Z', DAY: '2027-03-10' };
  Object.assign(at, { LATE: '2027-03-10T18:00:00Z', AFTER: '2027-03-10T19:00:00Z', NEXT: '2027-03-11' });
  for (const [vehicle, serviceInDate] of Object.entries(at))
    await t.makeJob(t.A._id, vehicle, { serviceInDate: new Date(serviceInDate) });
});
after(() => t.teardown());

test('job date filters count Indian days, for dates with and without a time', async () => {
  const { body } = await t.call(t.manager, 'GET', '/jobs?dateFrom=2027-03-10&dateTo=2027-03-10');
  assert.deepEqual(body.jobs.map((job) => job.vehicleNumber).sort(), ['DAY', 'EARLY', 'LATE']);
});
