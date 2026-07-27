import { IndianRupee } from "lucide-react";
import type { EditableTrip } from "../types/trip";
import { calculateBudget } from "../utils/calculateBudget";

interface BudgetSummaryProps {
  trip: EditableTrip;
}

export function BudgetSummary({ trip }: BudgetSummaryProps) {
  const budget = calculateBudget(trip);

  return (
    <section className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="budget-heading">
      <h2 id="budget-heading" className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <IndianRupee className="h-5 w-5 text-brand-600" aria-hidden="true" />
        Budget summary
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        Approximate figures based on the current itinerary &mdash; not a guaranteed price.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Total activity cost" value={`${trip.currency} ${budget.totalActivityCost.toLocaleString()}`} />
        <Stat label="Minimum trip budget" value={`${trip.currency} ${budget.minimumBudget.toLocaleString()}`} />
        <Stat label="Maximum trip budget" value={`${trip.currency} ${budget.maximumBudget.toLocaleString()}`} />
        <Stat label="Currency" value={trip.currency} />
      </div>

      <div className="mt-5">
        <p className="mb-2 text-sm font-medium text-slate-600">Daily estimated cost</p>
        <ul className="space-y-1.5">
          {budget.dailyCosts.map((day) => (
            <li key={day.dayId} className="flex items-center justify-between text-sm text-slate-600">
              <span>Day {day.dayNumber}</span>
              <span className="font-medium text-slate-800">
                {trip.currency} {day.cost.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-sand-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-semibold text-slate-800">{value}</p>
    </div>
  );
}
