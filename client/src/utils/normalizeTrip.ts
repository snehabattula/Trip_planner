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
