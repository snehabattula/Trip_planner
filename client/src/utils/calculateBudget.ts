import type { EditableTrip } from "../types/trip";

export interface DailyCost {
  dayId: string;
  dayNumber: number;
  cost: number;
}

export interface BudgetSummary {
  totalActivityCost: number;
  dailyCosts: DailyCost[];
  minimumBudget: number;
  maximumBudget: number;
  currency: string;
}

/**
 * Costs are recomputed from the live stop list (not just read off
 * `estimatedDailyCost`/`estimatedBudget`) so the summary stays accurate
 * after the user edits, adds, or removes stops. The AI-provided min/max
 * range is kept as the headline range and only falls back to the computed
 * total when Gemini didn't provide one.
 */
export function calculateBudget(trip: EditableTrip): BudgetSummary {
  const dailyCosts: DailyCost[] = trip.days.map((day) => ({
    dayId: day.id,
    dayNumber: day.dayNumber,
    cost: day.stops.reduce((sum, stop) => sum + stop.estimatedCost, 0),
  }));

  const totalActivityCost = dailyCosts.reduce((sum, day) => sum + day.cost, 0);

  const minimumBudget = trip.estimatedBudget.minimum > 0 ? trip.estimatedBudget.minimum : totalActivityCost;
  const maximumBudget = trip.estimatedBudget.maximum > 0 ? trip.estimatedBudget.maximum : totalActivityCost;

  return {
    totalActivityCost,
    dailyCosts,
    minimumBudget,
    maximumBudget,
    currency: trip.currency || "INR",
  };
}
