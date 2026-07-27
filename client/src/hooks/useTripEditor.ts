import { useCallback, useState } from "react";
import type { EditableDay, EditableStop, EditableTrip } from "../types/trip";
import { reorderStops } from "../utils/reorderStops";
import { generateId } from "../utils/generateId";

interface RemovedStopRecord {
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
  const [lastRemoved, setLastRemoved] = useState<RemovedStopRecord | null>(null);

  const loadTrip = useCallback((trip: EditableTrip) => {
    setOriginalTrip(trip);
    setCurrentTrip(trip);
    setIsModified(false);
    setLastRemoved(null);
  }, []);

  /** Reloading a saved trip: original/current may already differ if it was edited before saving. */
  const loadSavedTrip = useCallback((original: EditableTrip, current: EditableTrip) => {
    setOriginalTrip(original);
    setCurrentTrip(current);
    setIsModified(JSON.stringify(original) !== JSON.stringify(current));
    setLastRemoved(null);
  }, []);

  const clearTrip = useCallback(() => {
    setOriginalTrip(null);
    setCurrentTrip(null);
    setIsModified(false);
    setLastRemoved(null);
  }, []);

  const resetItinerary = useCallback(() => {
    setCurrentTrip(originalTrip);
    setIsModified(false);
    setLastRemoved(null);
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

  const removeStop = useCallback(
    (dayId: string, stopId: string) => {
      setCurrentTrip((trip) => {
        if (!trip) return trip;
        const day = trip.days.find((d) => d.id === dayId);
        const index = day?.stops.findIndex((s) => s.id === stopId) ?? -1;
        if (!day || index === -1) return trip;

        setLastRemoved({ dayId, stop: day.stops[index], index });

        return {
          ...trip,
          days: trip.days.map((d) =>
            d.id === dayId ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) } : d,
          ),
        };
      });
      setIsModified(true);
    },
    [],
  );

  const undoRemoveStop = useCallback(() => {
    if (!lastRemoved) return;
    const { dayId, stop, index } = lastRemoved;
    mutateDay(dayId, (day) => {
      const stops = [...day.stops];
      stops.splice(Math.min(index, stops.length), 0, stop);
      return { ...day, stops };
    });
    setLastRemoved(null);
  }, [lastRemoved, mutateDay]);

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
    lastRemoved,
    loadTrip,
    loadSavedTrip,
    clearTrip,
    resetItinerary,
    reorderStopsInDay,
    removeStop,
    undoRemoveStop,
    editStop,
    addStop,
    toggleStopCompleted,
    replaceDay,
    replaceTrip,
  };
}
