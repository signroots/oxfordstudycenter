require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventModel } = require('../src/modules/event/event.model.ts');
const service = require('../src/modules/event/event.service.ts');
const app = require('../src/app.ts').default;

test('upcoming events include today in India, exclude invalid and past dates, and sort by date', async () => {
  const original = EventModel.find;
  EventModel.find = async () => [
    { _id: '3', date: '2026-12-02' },
    { _id: '1', date: '2026-11-26' },
    { _id: '2', date: '2026-11-25T20:00:00Z' },
    { _id: '4', date: '2026-11-25' },
    { _id: '5', date: '2026-02-30' },
    { _id: '6', date: '27/11/2026' },
    { _id: '7', date: '2026-12-03', status: 'completed' },
  ];
  try {
    const events = await service.getUpcomingEvents(new Date('2026-11-25T20:00:00Z'));
    assert.deepEqual(events.map(event => event._id), ['1', '2', '3']);
  } finally {
    EventModel.find = original;
  }
});

test('public upcoming route returns events and their total, including an empty result', async () => {
  const original = service.getUpcomingEvents;
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  try {
    for (const events of [[{ title: 'First' }, { title: 'Second' }], []]) {
      service.getUpcomingEvents = async () => events;
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/events/upcoming`);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { success: true, total: events.length, data: events });
    }
  } finally {
    service.getUpcomingEvents = original;
    await new Promise(resolve => server.close(resolve));
  }
});
