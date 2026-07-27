import { useState } from "react";
import { Check, FolderOpen, Pencil, Trash2, X } from "lucide-react";
import type { SavedTrip } from "../types/trip";
import { Modal } from "./common/Modal";

interface SavedTripsProps {
  savedTrips: SavedTrip[];
  onClose: () => void;
  onLoad: (trip: SavedTrip) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function SavedTrips({ savedTrips, onClose, onLoad, onRename, onDelete, onClearAll }: SavedTripsProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  const startRename = (trip: SavedTrip) => {
    setEditingId(trip.id);
    setDraftName(trip.name);
  };

  const commitRename = (id: string) => {
    if (draftName.trim()) onRename(id, draftName.trim());
    setEditingId(null);
  };

  return (
    <Modal title="Saved trips" onClose={onClose}>
      {savedTrips.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          You haven&apos;t saved any trips yet. Generate an itinerary and hit &ldquo;Save trip&rdquo; to keep it here.
        </p>
      ) : (
        <>
          <ul className="max-h-[50vh] space-y-2 overflow-y-auto">
            {savedTrips.map((trip) => (
              <li key={trip.id} className="flex items-center gap-2 rounded-xl border border-sand-200 p-3">
                {editingId === trip.id ? (
                  <input
                    autoFocus
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename(trip.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    aria-label="Trip name"
                    className="form-input flex-1"
                  />
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">{trip.name}</p>
                    <p className="text-xs text-slate-400">
                      Saved {new Date(trip.savedAt).toLocaleDateString()} &middot; {trip.currentTrip.destination}
                    </p>
                  </div>
                )}

                <div className="flex shrink-0 items-center gap-1">
                  {editingId === trip.id ? (
                    <button
                      type="button"
                      onClick={() => commitRename(trip.id)}
                      aria-label="Save name"
                      className="rounded-lg p-1.5 text-brand-600 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startRename(trip)}
                      aria-label={`Rename ${trip.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-sand-100 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onLoad(trip)}
                    aria-label={`Open ${trip.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-sand-100 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <FolderOpen className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(trip.id)}
                    aria-label={`Delete ${trip.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onClearAll}
            className="mt-4 flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Clear all saved trips
          </button>
        </>
      )}
    </Modal>
  );
}
