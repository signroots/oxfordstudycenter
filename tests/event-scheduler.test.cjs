require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventModel } = require('../src/modules/event/event.model.ts');
const { completeDueEvents } = require('../src/modules/event/event.scheduler.ts');

test('scheduler completes past events and today’s events only from 6 AM India time', async () => {
  const oldFind = EventModel.find;
  const oldBulkWrite = EventModel.bulkWrite;
  let operations;
  EventModel.find = filter => {
    assert.deepEqual(filter, { status: { $ne: 'completed' } });
    return { select: () => ({ lean: async () => [
      { _id: 'past', date: '2026-11-27' },
      { _id: 'today', date: '2026-11-28' },
      { _id: 'timestamp', date: '2026-11-27T20:00:00Z' },
      { _id: 'future', date: '2026-11-29' },
      { _id: 'invalid', date: '28/11/2026' },
    ] }) };
  };
  EventModel.bulkWrite = async ops => { operations = ops; };
  try {
    await completeDueEvents(new Date('2026-11-28T00:29:59Z'));
    assert.deepEqual(operations.map(op => op.updateOne.filter._id), ['past']);
    await completeDueEvents(new Date('2026-11-28T00:30:00Z'));
    assert.deepEqual(operations.map(op => op.updateOne.filter._id), ['past', 'today', 'timestamp']);
    assert.equal(operations[1].updateOne.filter.date, '2026-11-28');
    assert.deepEqual(operations[1].updateOne.update, { $set: { status: 'completed' } });
  } finally {
    EventModel.find = oldFind;
    EventModel.bulkWrite = oldBulkWrite;
  }
});
