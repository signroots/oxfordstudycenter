// src/modules/event/event.service.ts

import { EventModel } from "./event.model";
import { IEvent } from "./event.types";

export const createEvent = async (
  data: IEvent
) => {
  return await EventModel.create(data);
};

export const getEvents = async () => {
  return await EventModel.find().sort({
    createdAt: -1,
  });
};

// Date-only values are calendar dates; timestamps are interpreted in India time.
export const indiaDate = (date: Date): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

export const eventDate = (value: string): string | null => {
  const match = /^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/.exec(value);
  if (!match) return null;
  const calendarDate = new Date(`${match[1]}T00:00:00Z`);
  if (Number.isNaN(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== match[1]) return null;
  if (value === match[1]) return match[1];
  const timestamp = new Date(value);
  return Number.isNaN(timestamp.getTime()) ? null : indiaDate(timestamp);
};

export const getUpcomingEvents = async (now = new Date()) => {
  const events = await EventModel.find();
  const today = indiaDate(now);
  return events
    .map((event) => ({ event, date: eventDate(event.date) }))
    .filter((item): item is { event: typeof events[number]; date: string } =>
      item.event.status !== "completed" && item.date !== null && item.date >= today
    )
    .sort((a, b) => a.date.localeCompare(b.date) || String(a.event._id).localeCompare(String(b.event._id)))
    .map((item) => item.event);
};

export const getSingleEvent = async (
  id: string
) => {
  return await EventModel.findById(id);
};

export const updateEvent = async (
  id: string,
  data: Partial<IEvent>
) => {
  return await EventModel.findByIdAndUpdate(
    id,
    data,
    {
      new: true,
    }
  );
};

export const deleteEvent = async (
  id: string
) => {
  return await EventModel.findByIdAndDelete(id);
};
