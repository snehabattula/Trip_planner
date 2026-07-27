import { CalendarDays, IndianRupee, RotateCcw, Save, TriangleAlert, Users, Wallet } from "lucide-react";
import type { EditableTrip } from "../../types/trip";

interface TripOverviewProps {
  trip: EditableTrip;
  isModified: boolean;
  onReset: () => void;
  onSave: () => void;
}

export function TripOverview({ trip, isModified, onReset, onSave }: TripOverviewProps) {
  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">{trip.tripTitle}</h1>
          <p className="mt-1 text-sm text-slate-500">{trip.destination}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isModified && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1.5 rounded-xl border border-sand-300 px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-red-300 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset itinerary
            </button>
          )}
          <button
            type="button"
            onClick={onSave}
            className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save trip
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <Pill icon={CalendarDays}>{trip.numberOfDays} days</Pill>
        <Pill icon={Users}>
          {trip.numberOfTravelers} {trip.numberOfTravelers === 1 ? "traveler" : "travelers"}
        </Pill>
        <Pill>{trip.travelStyle} pace</Pill>
        <Pill icon={Wallet}>{trip.budgetLevel} budget</Pill>
        {isModified && (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            Manually edited
          </span>
        )}
      </div>

      {trip.summary && <p className="mt-4 text-sm leading-relaxed text-slate-600">{trip.summary}</p>}

      <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3.5 py-2 text-sm font-medium text-brand-700">
        <IndianRupee className="h-4 w-4" aria-hidden="true" />
        Estimated budget: {trip.currency} {trip.estimatedBudget.minimum.toLocaleString()} &ndash;{" "}
        {trip.estimatedBudget.maximum.toLocaleString()}
        <span className="text-brand-500">(approx.)</span>
      </div>

      {trip.warnings.length > 0 && (
        <div className="mt-4 space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3">
          {trip.warnings.map((warning, i) => (
            <p key={i} className="flex items-start gap-1.5 text-sm text-amber-800">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {warning}
            </p>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-slate-400">
        Prices, opening hours, and availability are AI-generated estimates &mdash; please verify before booking.
      </p>
    </div>
  );
}

function Pill({ icon: Icon, children }: { icon?: typeof CalendarDays; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-3 py-1.5 font-medium text-slate-600">
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {children}
    </span>
  );
}
