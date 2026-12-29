require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { AdminModel } = require('../src/modules/auth/auth.model.ts');
const { EventModel } = require('../src/modules/event/event.model.ts');
const { EventRegistrationModel } = require('../src/modules/event-registrations/event-registration.model.ts');
const app = require('../src/app.ts').default;

test('event registrations support public creation and protected admin management', async () => {
  const secret = process.env.JWT_SECRET;
  const old = { admin: AdminModel.exists, event: EventModel.exists, exists: EventRegistrationModel.exists, create: EventRegistrationModel.create, find: EventRegistrationModel.find, count: EventRegistrationModel.countDocuments, update: EventRegistrationModel.findByIdAndUpdate, delete: EventRegistrationModel.findByIdAndDelete };
  const id = '507f1f77bcf86cd799439011';
  let exists = false;
  let race = false;
  let receivedFilter;
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: id });
  EventModel.exists = async ({ _id }) => _id === id ? { _id: id } : null;
  EventRegistrationModel.exists = async () => exists;
  EventRegistrationModel.create = async data => {
    if (race) throw Object.assign(new Error('duplicate'), { code: 11000 });
    const doc = new EventRegistrationModel(data);
    await doc.validate();
    return doc;
  };
  EventRegistrationModel.find = filter => {
    receivedFilter = filter;
    return { sort: sort => {
      assert.deepEqual(sort, { createdAt: -1, _id: -1 });
      const result = [{ fullName: 'Anu', phoneNumber: '123', event: { title: 'Event' } }, { event: null }];
      const populated = { lean: async () => result };
      return { skip: skip => ({ limit: limit => ({ populate: () => { assert.equal(skip, 2); assert.equal(limit, 2); return populated; } }) }), populate: () => populated };
    } };
  };
  EventRegistrationModel.countDocuments = async filter => { assert.deepEqual(filter, receivedFilter); return 3; };
  EventRegistrationModel.findByIdAndUpdate = (registrationId, update) => ({ populate: async () => registrationId === id ? { status: update.status } : null });
  EventRegistrationModel.findByIdAndDelete = async registrationId => registrationId === id ? { _id: id } : null;
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  const base = `http://127.0.0.1:${server.address().port}/api/event-registrations`;
  const headers = { Authorization: `Bearer ${jwt.sign({ adminId: id }, process.env.JWT_SECRET)}` };
  const post = body => fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  try {
    assert.equal((await post({ fullName: '', phoneNumber: '123', event: id })).status, 400);
    assert.equal((await post({ fullName: 'Anu', phoneNumber: '123', event: '507f1f77bcf86cd799439012' })).status, 404);
    const created = await post({ fullName: ' Anu ', phoneNumber: ' 123 ', event: id });
    assert.equal(created.status, 201);
    assert.equal((await created.json()).data.fullName, 'Anu');
    exists = true;
    assert.equal((await post({ fullName: 'Anu', phoneNumber: '123', event: id })).status, 409);
    exists = false; race = true;
    assert.equal((await post({ fullName: 'Anu', phoneNumber: '123', event: id })).status, 409);
    assert.equal((await fetch(base)).status, 401);
    assert.equal((await fetch(`${base}?limit=101`, { headers })).status, 400);
    const list = await fetch(`${base}?page=2&limit=2&status=called`, { headers });
    const body = await list.json();
    assert.equal(list.status, 200);
    assert.deepEqual(receivedFilter, { status: 'called' });
    assert.deepEqual(body.pagination, { page: 2, limit: 2, total: 3, totalPages: 2 });
    assert.equal(body.data[0].event.title, 'Event');
    assert.equal(body.data[1].event, null);
    assert.equal(body.data[0].status, 'pending');
    assert.equal((await fetch(`${base}?page=2&limit=2&event=${id}`, { headers })).status, 200);
    assert.deepEqual(receivedFilter, { event: id });
    assert.equal((await fetch(`${base}?page=2&limit=2&event=${id}&status=pending`, { headers })).status, 200);
    assert.deepEqual(receivedFilter, { event: id, $or: [{ status: 'pending' }, { status: { $exists: false } }, { status: { $type: 'null' } }] });
    for (const endpoint of [base, `${base}/export`]) {
      assert.equal((await fetch(`${endpoint}?event=invalid`, { headers })).status, 400);
      assert.equal((await fetch(`${endpoint}?event=`, { headers })).status, 400);
    }
    assert.equal((await fetch(`${base}/export`, { headers })).status, 200);
    assert.deepEqual(receivedFilter, {});
    assert.equal((await fetch(`${base}/export?event=${id}&status=called`, { headers })).status, 200);
    assert.deepEqual(receivedFilter, { event: id, status: 'called' });
    const patch = (registrationId, status) => fetch(`${base}/${registrationId}/status`, { method: 'PATCH', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    assert.equal((await patch(id, 'called')).status, 200);
    assert.equal((await patch(id, 'other')).status, 400);
    assert.equal((await fetch(`${base}/${id}`, { method: 'DELETE' })).status, 401);
    assert.equal((await fetch(`${base}/invalid`, { method: 'DELETE', headers })).status, 400);
    assert.equal((await fetch(`${base}/507f1f77bcf86cd799439012`, { method: 'DELETE', headers })).status, 404);
    assert.equal((await fetch(`${base}/${id}`, { method: 'DELETE', headers })).status, 200);
    assert.ok(EventRegistrationModel.schema.indexes().some(([keys, options]) => keys.event === 1 && keys.phoneNumber === 1 && options.unique));
  } finally {
    AdminModel.exists = old.admin; EventModel.exists = old.event;
    EventRegistrationModel.exists = old.exists; EventRegistrationModel.create = old.create; EventRegistrationModel.find = old.find; EventRegistrationModel.countDocuments = old.count; EventRegistrationModel.findByIdAndUpdate = old.update; EventRegistrationModel.findByIdAndDelete = old.delete;
    if (secret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = secret;
    await new Promise(resolve => server.close(resolve));
  }
});
