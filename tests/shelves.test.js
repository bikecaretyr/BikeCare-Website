const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./helpers');

let t;
before(async () => {
  t = await setup();
});
after(() => t.teardown());

const addPart = (user, partNumber, shelf, branch) =>
  t.call(user, 'POST', '/parts', { partNumber, partName: partNumber, shelf, branch });
const shelves = async (user, branch) => (await t.call(user, 'GET', `/shelves?branch=${branch}`)).body.shelves;
const listed = async (user, branch) => (await shelves(user, branch)).map((s) => `${s.name}:${s.parts}`);
const shelfId = async (name, branch = t.A._id) => (await shelves(t.admin, branch)).find((s) => s.name === name)._id;
const shelfOf = async (partNumber) => (await t.model('Part').findOne({ partNumber })).shelf;

test('a shelf typed on a part joins its branch list once, however it is typed', async () => {
  assert.equal((await addPart(t.manager, 'P1', ' rack  a2 ')).body.part.shelf, 'RACK A2');
  await addPart(t.manager, 'P2', 'Rack A2');
  await addPart(t.manager, 'P3', 'rack a10');
  await addPart(t.manager, 'P4');
  await addPart(t.admin, 'P1', 'rack a2', t.B._id);
  assert.deepEqual(await listed(t.manager, t.A._id), ['RACK A2:2', 'RACK A10:1']);
  assert.deepEqual(await listed(t.admin, t.B._id), ['RACK A2:1']);
  assert.equal((await t.call(t.manager, 'GET', '/parts?search=a10')).body.total, 1);
});

test('a part can move to another shelf or off the shelves, and empty shelves stay listed', async () => {
  const part = await t.model('Part').findOne({ partNumber: 'P3' });
  const edit = (body) => t.call(t.manager, 'PATCH', `/parts/${part._id}`, body);
  await edit({ shelf: 'top' });
  assert.deepEqual(await listed(t.manager, t.A._id), ['RACK A2:2', 'RACK A10:0', 'TOP:1']);
  await edit({ partName: 'same shelf' });
  assert.equal(await shelfOf('P3'), 'TOP');
  await edit({ shelf: '' });
  assert.deepEqual(await listed(t.manager, t.A._id), ['RACK A2:2', 'RACK A10:0', 'TOP:0']);
  assert.equal((await edit({ shelf: 'x'.repeat(41) })).status, 400);
});

test('renaming a shelf moves its parts, in that branch only', async () => {
  const id = await shelfId('RACK A2');
  assert.equal((await t.call(t.manager, 'PATCH', `/shelves/${id}`, { name: 'top' })).status, 409);
  assert.equal((await t.call(t.manager, 'PATCH', `/shelves/${id}`, { name: ' ' })).status, 400);
  assert.equal((await t.call(t.manager, 'PATCH', `/shelves/${id}`, { name: 'front 1' })).status, 200);
  assert.deepEqual(await listed(t.manager, t.A._id), ['FRONT 1:2', 'RACK A10:0', 'TOP:0']);
  assert.equal(await shelfOf('P2'), 'FRONT 1');
  assert.deepEqual(await listed(t.admin, t.B._id), ['RACK A2:1']);
});

test('removing a shelf keeps its parts, without a shelf', async () => {
  assert.equal((await t.call(t.manager, 'DELETE', `/shelves/${await shelfId('FRONT 1')}`)).status, 200);
  assert.deepEqual(await listed(t.manager, t.A._id), ['RACK A10:0', 'TOP:0']);
  assert.equal(await shelfOf('P2'), undefined);
  assert.equal(await t.model('Part').countDocuments({ branch: t.A._id, isActive: true }), 4);
});

test('managers change only their own branch, and employees change nothing', async () => {
  const [own, other] = [await shelfId('TOP'), await shelfId('RACK A2', t.B._id)];
  for (const [user, id] of [
    [t.manager, other],
    [t.employee, own],
  ]) {
    assert.equal((await t.call(user, 'PATCH', `/shelves/${id}`, { name: 'x' })).status, 403);
    assert.equal((await t.call(user, 'DELETE', `/shelves/${id}`)).status, 403);
  }
  assert.deepEqual(await listed(t.employee, t.B._id), await listed(t.manager, t.A._id));
  assert.equal((await t.call(t.admin, 'GET', '/shelves')).status, 400);
  assert.equal((await t.call(t.admin, 'DELETE', `/shelves/${other}`)).status, 200);
});

test("an employee's shelf joins the list when the request is approved", async () => {
  assert.equal((await addPart(t.employee, 'P9', 'back 9')).status, 202);
  assert.ok(!(await listed(t.manager, t.A._id)).includes('BACK 9:0'));
  const request = await t.model('ApprovalRequest').findOne({ type: 'part_add' });
  const res = await t.call(t.manager, 'POST', `/approvals/${request._id}/review`, { action: 'approve' });
  assert.equal(res.status, 200, res.body.message);
  assert.ok((await listed(t.manager, t.A._id)).includes('BACK 9:1'));
});

test('parts saved at the same moment share one new shelf', async () => {
  const results = await Promise.all(['Q1', 'Q2', 'Q3', 'Q4'].map((n) => addPart(t.manager, n, 'rush')));
  assert.deepEqual(results.map((r) => r.status), [201, 201, 201, 201]); // prettier-ignore
  assert.ok((await listed(t.manager, t.A._id)).includes('RUSH:4'));
});
