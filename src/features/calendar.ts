<<<<<<< HEAD
import { db } from "../data/database";
import { createId } from "../utils/id";

import type {
  CalendarEvent
} from "../data/models";

export async function createEvent(
  input: Omit<CalendarEvent, "id">
): Promise<void> {
  if (!input.title.trim() || !input.date) {
    throw new Error("Le titre et la date sont obligatoires.");
  }

  await db.events.add({
    ...input,
    id: createId()
  });
}

export async function updateEvent(
  id: string,
  changes: Partial<CalendarEvent>
): Promise<void> {
  const event = await db.events.get(id);

  if (!event) return;

  await db.events.put({
    ...event,
    ...changes,
    id
  });
}

export async function deleteEvent(
  id: string
): Promise<void> {
  await db.events.delete(id);
}

export async function getEvents(): Promise<CalendarEvent[]> {
  return db.events.orderBy("date").toArray();
=======
import { db } from "../data/database";
import { createId } from "../utils/id";

import type {
  CalendarEvent
} from "../data/models";

export async function createEvent(
  input: Omit<CalendarEvent, "id">
): Promise<void> {
  if (!input.title.trim() || !input.date) {
    throw new Error("Le titre et la date sont obligatoires.");
  }

  await db.events.add({
    ...input,
    id: createId()
  });
}

export async function updateEvent(
  id: string,
  changes: Partial<CalendarEvent>
): Promise<void> {
  const event = await db.events.get(id);

  if (!event) return;

  await db.events.put({
    ...event,
    ...changes,
    id
  });
}

export async function deleteEvent(
  id: string
): Promise<void> {
  await db.events.delete(id);
}

export async function getEvents(): Promise<CalendarEvent[]> {
  return db.events.orderBy("date").toArray();
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
}