import { Compass, BookmarkCheck } from "lucide-react";

interface HeaderProps {
  onShowSavedTrips: () => void;
  savedTripsCount: number;
}

export function Header({ onShowSavedTrips, savedTripsCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-200 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold text-slate-800">Wayfarer</span>
        </div>

        <button
          type="button"
          onClick={onShowSavedTrips}
          className="flex items-center gap-2 rounded-full border border-sand-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Saved trips</span>
          {savedTripsCount > 0 && (
            <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-100 px-1 text-xs font-semibold text-brand-700">
              {savedTripsCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
