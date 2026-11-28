import { EventModel } from "./event.model";
import { eventDate, indiaDate } from "./event.service";

// India uses UTC+05:30; 06:00 in India is 00:30 UTC.
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const completeDueEvents = async (now = new Date()) => {
  const today = indiaDate(now);
  const indiaTime = new Date(now.getTime() + INDIA_OFFSET_MS);
  const afterCutoff = indiaTime.getUTCHours() >= 6;
  const events = await EventModel.find({ status: { $ne: "completed" } }).select("_id date").lean();
  const due = events.filter(event => {
    const date = eventDate(event.date);
    return date !== null && (date < today || (afterCutoff && date === today));
  });
  if (due.length === 0) return;
  // Match the original date too, so a concurrent reschedule is not overwritten.
  await EventModel.bulkWrite(due.map(event => ({
    updateOne: { filter: { _id: event._id, date: event.date, status: { $ne: "completed" } }, update: { $set: { status: "completed" } } },
  })));
};

export const startEventScheduler = () => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  const scheduleNext = () => {
    const now = Date.now();
    const indiaNow = new Date(now + INDIA_OFFSET_MS);
    let next = Date.UTC(indiaNow.getUTCFullYear(), indiaNow.getUTCMonth(), indiaNow.getUTCDate()) + SIX_HOURS_MS - INDIA_OFFSET_MS;
    if (next <= now) next += DAY_MS;
    timer = setTimeout(run, next - now);
  };
  const run = async () => {
    try {
      await completeDueEvents();
    } catch (error) {
      console.error("Failed to complete due events:", error);
    } finally {
      if (!stopped) scheduleNext();
    }
  };
  void run();
  return () => { stopped = true; if (timer) clearTimeout(timer); };
};
