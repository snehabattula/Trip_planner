import type { TripInput } from "../schemas/tripSchema";
import type { EditableDay, EditableStop, EditableTrip } from "../types/trip";
import { generateId } from "./generateId";

/**
 * Schema validation guarantees shape, not uniqueness — Gemini occasionally
 * repeats or omits ids. dnd-kit and React keys both need every id to be
 * unique, so this backfills blanks and de-dupes collisions, and layers on
 * the editor-only `completed` flag. Also reconciles `numberOfDays` against
 * the actual `days.length`, since the array is the source of truth for
 * what renders.
 */
export function normalizeTrip(trip: TripInput): EditableTrip {
  const seenIds = new Set<string>();

  const ensureUniqueId = (candidate: string, prefix: string): string => {
    let id = candidate && candidate.trim() ? candidate.trim() : generateId(prefix);
    while (seenIds.has(id)) {
      id = generateId(prefix);
    }
    seenIds.add(id);
    return id;
  };

  const days: EditableDay[] = trip.days.map((day, dayIndex) => {
    const dayId = ensureUniqueId(day.id, `day-${dayIndex + 1}`);

    const stops: EditableStop[] = day.stops.map((stop, stopIndex) => ({
      ...stop,
      id: ensureUniqueId(stop.id, `${dayId}-stop-${stopIndex + 1}`),
      completed: false,
    }));

    return {
      ...day,
      id: dayId,
      dayNumber: day.dayNumber || dayIndex + 1,
      title: day.title || `Day ${dayIndex + 1}`,
      stops,
    };
  });

  return {
    ...trip,
    numberOfDays: days.length,
    days,
  };
}

/**
 * Used after refine/regenerate-day responses: those come back as plain
 * `TripInput` from the AI, so normalizing them fresh would reset every
 * stop's `completed` flag to false — wiping out a user's checklist progress
 * just because they asked to tweak Day 2. Carrying `completed` over by
 * stop id (the one piece of editor state that's purely user bookkeeping,
 * unrelated to content) avoids that, while `isEdited`/`isCustom` are left
 * to reset since the content itself is fresh from the AI again.
 */
export function mergeTripEditorState(newTrip: TripInput, previousTrip: EditableTrip | null): EditableTrip {
  const normalized = normalizeTrip(newTrip);
  if (!previousTrip) return normalized;

  const previousCompletedById = new Map<string, boolean>();
  for (const day of previousTrip.days) {
    for (const stop of day.stops) {
      previousCompletedById.set(stop.id, stop.completed);
    }
  }

  return {
    ...normalized,
    days: normalized.days.map((day) => ({
      ...day,
      stops: day.stops.map((stop) => ({
        ...stop,
        completed: previousCompletedById.get(stop.id) ?? false,
      })),
    })),
  };
}
