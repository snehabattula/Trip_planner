import { MapPinned } from "lucide-react";

export function EmptyState() {
  return (
    <div className="animate-fade-in flex flex-col items-center rounded-2xl border border-dashed border-sand-300 bg-white/60 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">
        <MapPinned className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-xl font-semibold text-slate-800">Where do you want to go?</h2>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Describe your ideal trip and receive an editable day-by-day itinerary &mdash; complete with activities,
        costs, and local tips you can rearrange, edit, or add to.
      </p>
    </div>
  );
}
