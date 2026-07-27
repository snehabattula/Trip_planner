import { useCallback } from "react";
import type { EditableTrip, SavedTrip } from "../types/trip";
import { useLocalStorage } from "./useLocalStorage";
import { generateId } from "../utils/generateId";

const STORAGE_KEY = "wayfarer:saved-trips";

export function useSavedTrips() {
  const [savedTrips, setSavedTrips] = useLocalStorage<SavedTrip[]>(STORAGE_KEY, []);

  const saveTrip = useCallback(
    (originalTrip: EditableTrip, currentTrip: EditableTrip) => {
      const entry: SavedTrip = {
        id: generateId("trip"),
        name: currentTrip.tripTitle,
        savedAt: new Date().toISOString(),
        originalTrip,
        currentTrip,
      };
      setSavedTrips((current) => [entry, ...current]);
      return entry;
    },
    [setSavedTrips],
  );

  const renameTrip = useCallback(
    (id: string, name: string) => {
      setSavedTrips((current) => current.map((trip) => (trip.id === id ? { ...trip, name } : trip)));
    },
    [setSavedTrips],
  );

  const deleteTrip = useCallback(
    (id: string) => {
      setSavedTrips((current) => current.filter((trip) => trip.id !== id));
    },
    [setSavedTrips],
  );

  const clearAll = useCallback(() => {
    setSavedTrips([]);
  }, [setSavedTrips]);

  return { savedTrips, saveTrip, renameTrip, deleteTrip, clearAll };
}
