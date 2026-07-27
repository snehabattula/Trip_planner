import { useCallback, useState } from "react";
import type { EditableDay, EditableStop, EditableTrip } from "../types/trip";
import { reorderStops } from "../utils/reorderStops";
import { generateId } from "../utils/generateId";

export interface RemovedStopRecord {
  dayId: string;
  stop: EditableStop;
  index: number;
}

export type NewStopInput = Omit<EditableStop, "id" | "completed" | "isCustom" | "isEdited">;
export type StopEditInput = Omit<EditableStop, "id" | "completed" | "isCustom" | "isEdited">;

/**
 * Owns all itinerary editing state client-side. Keeps `originalTrip`
 * untouched so "reset to original" always has something to restore to, and
 * tracks `isModified` so the UI can signal when the itinerary has diverged
 * from what the AI produced.
 */
export function useTripEditor() {
  const [originalTrip, setOriginalTrip] = useState<EditableTrip | null>(null);
  const [currentTrip, setCurrentTrip] = useState<EditableTrip | null>(null);
  const [isModified, setIsModified] = useState(false);

  const loadTrip = useCallback((trip: EditableTrip) => {
    setOriginalTrip(trip);
    setCurrentTrip(trip);
    setIsModified(false);
  }, []);

  /** Reloading a saved trip: original/current may already differ if it was edited before saving. */
  const loadSavedTrip = useCallback((original: EditableTrip, current: EditableTrip) => {
    setOriginalTrip(original);
    setCurrentTrip(current);
    setIsModified(JSON.stringify(original) !== JSON.stringify(current));
  }, []);

  const clearTrip = useCallback(() => {
    setOriginalTrip(null);
    setCurrentTrip(null);
    setIsModified(false);
  }, []);

  const resetItinerary = useCallback(() => {
    setCurrentTrip(originalTrip);
    setIsModified(false);
  }, [originalTrip]);

  const mutateDay = useCallback((dayId: string, updater: (day: EditableDay) => EditableDay) => {
    setCurrentTrip((trip) => {
      if (!trip) return trip;
      return {
        ...trip,
        days: trip.days.map((day) => (day.id === dayId ? updater(day) : day)),
      };
    });
    setIsModified(true);
  }, []);

  const reorderStopsInDay = useCallback(
    (dayId: string, fromIndex: number, toIndex: number) => {
      mutateDay(dayId, (day) => ({ ...day, stops: reorderStops(day.stops, fromIndex, toIndex) }));
    },
    [mutateDay],
  );

  /**
   * Returns the removed stop + its original index so callers (the "Undo"
   * toast) can restore it precisely, instead of stashing it in hook state.
   * A removal followed immediately by a `toast()` call happens within the
   * same synchronous handler, before React flushes the state update — a
   * closure over hook-internal "last removed" state would still see the
   * *previous* value at that point and silently restore the wrong thing
   * (or nothing). Returning the record directly sidesteps that entirely.
   */
  const removeStop = useCallback(
    (dayId: string, stopId: string): RemovedStopRecord | null => {
      if (!currentTrip) return null;
      const day = currentTrip.days.find((d) => d.id === dayId);
      const index = day?.stops.findIndex((s) => s.id === stopId) ?? -1;
      if (!day || index === -1) return null;

      const record: RemovedStopRecord = { dayId, stop: day.stops[index], index };
      mutateDay(dayId, (d) => ({ ...d, stops: d.stops.filter((s) => s.id !== stopId) }));
      return record;
    },
    [currentTrip, mutateDay],
  );

  const restoreStop = useCallback(
    (record: RemovedStopRecord) => {
      mutateDay(record.dayId, (day) => {
        const stops = [...day.stops];
        stops.splice(Math.min(record.index, stops.length), 0, record.stop);
        return { ...day, stops };
      });
    },
    [mutateDay],
  );

  const editStop = useCallback(
    (dayId: string, stopId: string, updates: StopEditInput) => {
      mutateDay(dayId, (day) => ({
        ...day,
        stops: day.stops.map((stop) =>
          stop.id === stopId ? { ...stop, ...updates, isEdited: true } : stop,
        ),
      }));
    },
    [mutateDay],
  );

  const addStop = useCallback(
    (dayId: string, newStop: NewStopInput) => {
      mutateDay(dayId, (day) => ({
        ...day,
        stops: [
          ...day.stops,
          { ...newStop, id: generateId(`${dayId}-stop`), completed: false, isCustom: true },
        ],
      }));
    },
    [mutateDay],
  );

  const toggleStopCompleted = useCallback(
    (dayId: string, stopId: string) => {
      mutateDay(dayId, (day) => ({
        ...day,
        stops: day.stops.map((stop) =>
          stop.id === stopId ? { ...stop, completed: !stop.completed } : stop,
        ),
      }));
    },
    [mutateDay],
  );

  const replaceDay = useCallback((dayId: string, newDay: EditableDay) => {
    setCurrentTrip((trip) => {
      if (!trip) return trip;
      return { ...trip, days: trip.days.map((day) => (day.id === dayId ? newDay : day)) };
    });
    setIsModified(true);
  }, []);

  const replaceTrip = useCallback((newTrip: EditableTrip) => {
    setCurrentTrip(newTrip);
    setIsModified(true);
  }, []);

  return {
    originalTrip,
    currentTrip,
    isModified,
    loadTrip,
    loadSavedTrip,
    clearTrip,
    resetItinerary,
    reorderStopsInDay,
    removeStop,
    restoreStop,
    editStop,
    addStop,
    toggleStopCompleted,
    replaceDay,
    replaceTrip,
  };
}
