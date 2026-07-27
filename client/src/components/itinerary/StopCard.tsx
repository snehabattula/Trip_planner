import { forwardRef } from "react";
import { Car, ChevronDown, Clock, ExternalLink, GripVertical, IndianRupee, Pencil, Trash2, Timer } from "lucide-react";
import type { EditableStop } from "../../types/trip";
import { getCategoryStyle } from "../../utils/stopCategoryStyle";
import { createMapUrl } from "../../utils/createMapUrl";

interface StopCardProps {
  stop: EditableStop;
  destination: string;
  currency: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onToggleCompleted: () => void;
  dragHandleAttributes?: React.HTMLAttributes<HTMLButtonElement>;
  dragHandleListeners?: Record<string, unknown>;
  isDragging?: boolean;
  style?: React.CSSProperties;
}

export const StopCard = forwardRef<HTMLLIElement, StopCardProps>(function StopCard(
  {
    stop,
    destination,
    currency,
    expanded,
    onToggleExpand,
    onEdit,
    onRemove,
    onToggleCompleted,
    dragHandleAttributes,
    dragHandleListeners,
    isDragging,
    style,
  },
  ref,
) {
  const { icon: CategoryIcon, badgeClass } = getCategoryStyle(stop.category);
  const panelId = `stop-panel-${stop.id}`;

  return (
    <li
      ref={ref}
      style={style}
      className={`rounded-xl border bg-white transition ${
        isDragging ? "border-brand-400 shadow-md" : "border-sand-200"
      } ${stop.completed ? "opacity-70" : ""}`}
    >
      <div className="flex items-start gap-2 p-3">
        <button
          type="button"
          aria-label={`Reorder ${stop.title}`}
          className="mt-1 shrink-0 cursor-grab touch-none rounded p-1 text-slate-300 hover:text-slate-500 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          {...dragHandleAttributes}
          {...dragHandleListeners}
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>

        <input
          type="checkbox"
          checked={stop.completed}
          onChange={onToggleCompleted}
          aria-label={`Mark ${stop.title} as completed`}
          className="mt-1.5 h-4 w-4 shrink-0 rounded border-sand-300 text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500"
        />

        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="flex flex-1 items-start justify-between gap-2 text-left focus-visible:outline-none"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {stop.time && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {stop.time}
                </span>
              )}
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`}>
                <CategoryIcon className="h-3 w-3" aria-hidden="true" />
                {stop.category}
              </span>
              {stop.isCustom && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">
                  Added by you
                </span>
              )}
              {stop.isEdited && !stop.isCustom && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                  Edited
                </span>
              )}
            </div>
            <p className={`mt-1 font-semibold text-slate-800 ${stop.completed ? "line-through" : ""}`}>
              {stop.title}
            </p>
          </div>
          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        <div className="mt-0.5 flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${stop.title}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-sand-100 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${stop.title}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {expanded && (
        <div id={panelId} className="animate-slide-up space-y-3 border-t border-sand-100 px-3 pb-3 pt-3 text-sm">
          {stop.description && <p className="text-slate-600">{stop.description}</p>}

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
              {stop.durationMinutes} min
            </span>
            <span className="inline-flex items-center gap-1">
              <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
              {currency} {stop.estimatedCost.toLocaleString()}
            </span>
            {stop.travelMinutesFromPrevious > 0 && (
              <span className="inline-flex items-center gap-1">
                <Car className="h-3.5 w-3.5" aria-hidden="true" />
                {stop.travelMinutesFromPrevious} min travel
              </span>
            )}
          </div>

          {stop.tips.length > 0 && (
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-500">
              {stop.tips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          )}

          {stop.notes && (
            <p className="rounded-lg bg-sand-50 p-2 text-xs text-slate-600">
              <span className="font-medium text-slate-500">Your notes: </span>
              {stop.notes}
            </p>
          )}

          <a
            href={createMapUrl(stop.title, destination)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
          >
            View on Google Maps
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      )}
    </li>
  );
});
