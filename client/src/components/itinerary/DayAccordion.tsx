import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ChevronDown, IndianRupee, Plus, RefreshCcw, Loader2 } from "lucide-react";
import type { EditableDay, EditableStop } from "../../types/trip";
import { SortableStop } from "./SortableStop";
import { EditStopModal } from "./EditStopModal";
import { AddStopModal } from "./AddStopModal";
import type { NewStopInput, StopEditInput } from "../../hooks/useTripEditor";

interface DayAccordionProps {
  day: EditableDay;
  destination: string;
  currency: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  onReorderStops: (fromIndex: number, toIndex: number) => void;
  onRemoveStop: (stopId: string) => void;
  onEditStop: (stopId: string, updates: StopEditInput) => void;
  onAddStop: (newStop: NewStopInput) => void;
  onToggleStopCompleted: (stopId: string) => void;
  onRegenerateDay?: () => void;
  isRegenerating?: boolean;
}

export function DayAccordion({
  day,
  destination,
  currency,
  isOpen,
  onToggleOpen,
  onReorderStops,
  onRemoveStop,
  onEditStop,
  onAddStop,
  onToggleStopCompleted,
  onRegenerateDay,
  isRegenerating,
}: DayAccordionProps) {
  const [expandedStopIds, setExpandedStopIds] = useState<Set<string>>(new Set());
  const [editingStop, setEditingStop] = useState<EditableStop | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const toggleStopExpanded = (stopId: string) => {
    setExpandedStopIds((current) => {
      const next = new Set(current);
      if (next.has(stopId)) next.delete(stopId);
      else next.add(stopId);
      return next;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = day.stops.findIndex((stop) => stop.id === active.id);
    const toIndex = day.stops.findIndex((stop) => stop.id === over.id);
    if (fromIndex === -1 || toIndex === -1) return;
    onReorderStops(fromIndex, toIndex);
  };

  const panelId = `day-panel-${day.id}`;
  const completedCount = day.stops.filter((s) => s.completed).length;

  return (
    <section className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full items-start justify-between gap-3 p-4 text-left sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
      >
        <div className="flex gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-white">
            {day.dayNumber}
          </span>
          <div>
            <h3 className="font-semibold text-slate-800">{day.title}</h3>
            {day.summary && <p className="mt-0.5 text-sm text-slate-500">{day.summary}</p>}
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                {currency} {day.estimatedDailyCost.toLocaleString()} est.
              </span>
              {completedCount > 0 && (
                <span>
                  {completedCount}/{day.stops.length} completed
                </span>
              )}
            </div>
          </div>
        </div>
        <ChevronDown
          className={`mt-2 h-5 w-5 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div id={panelId} className="animate-slide-up border-t border-sand-100 p-4 sm:p-5">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={day.stops.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <ul className="space-y-2.5">
                {day.stops.map((stop) => (
                  <SortableStop
                    key={stop.id}
                    stop={stop}
                    destination={destination}
                    currency={currency}
                    expanded={expandedStopIds.has(stop.id)}
                    onToggleExpand={() => toggleStopExpanded(stop.id)}
                    onEdit={() => setEditingStop(stop)}
                    onRemove={() => onRemoveStop(stop.id)}
                    onToggleCompleted={() => onToggleStopCompleted(stop.id)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>

          {day.stops.length === 0 && (
            <p className="rounded-xl border border-dashed border-sand-300 p-4 text-center text-sm text-slate-400">
              No stops left for this day. Add one below.
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-brand-300 bg-brand-50 px-3.5 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add a stop
            </button>

            {onRegenerateDay && (
              <button
                type="button"
                onClick={onRegenerateDay}
                disabled={isRegenerating}
                className="flex items-center gap-1.5 rounded-xl border border-sand-300 px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {isRegenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCcw className="h-4 w-4" aria-hidden="true" />
                )}
                Regenerate this day
              </button>
            )}
          </div>
        </div>
      )}

      {editingStop && (
        <EditStopModal
          stop={editingStop}
          onClose={() => setEditingStop(null)}
          onSave={(updates) => {
            onEditStop(editingStop.id, updates);
            setEditingStop(null);
          }}
        />
      )}

      {isAddModalOpen && (
        <AddStopModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={(newStop) => {
            onAddStop(newStop);
            setIsAddModalOpen(false);
          }}
        />
      )}
    </section>
  );
}
