const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t, first, second;

before(async () => {
  t = await setup();
  first = await t.makeJob(t.A._id, 'AAA');
  second = await t.makeJob(t.B._id, 'BBB');
});
after(() => t.teardown());

test('two branches at the same count get different job numbers', () => {
  assert.match(first.jobNo, /^JC-A-\d{8}-0001$/);
  assert.match(second.jobNo, /^JC-B-\d{8}-0001$/);
});

test('vehicle lookup is reachable and limited to the user\'s branch', async () => {
  const lookup = (user, vehicle) => t.call(user, 'GET', `/jobs/vehicle-lookup?vehicle=${vehicle}`);
  for (const user of [t.manager, t.employee]) {
    assert.equal((await lookup(user, 'aaa')).body.found, true);
    assert.equal((await lookup(user, 'BBB')).body.found, false);
  }
  assert.equal((await lookup(t.admin, 'BBB')).body.found, true);
});
