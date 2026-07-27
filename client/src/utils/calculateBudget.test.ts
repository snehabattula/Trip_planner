import { describe, expect, it } from "vitest";
import { calculateBudget } from "./calculateBudget";
import { normalizeTrip } from "./normalizeTrip";
import { mockTripInput } from "../mocks/mockTrip";

describe("calculateBudget", () => {
  const trip = normalizeTrip(mockTripInput);

  it("sums each day's stop costs into a daily cost", () => {
    const budget = calculateBudget(trip);
    trip.days.forEach((day, index) => {
      const expected = day.stops.reduce((sum, stop) => sum + stop.estimatedCost, 0);
      expect(budget.dailyCosts[index].cost).toBe(expected);
    });
  });

  it("totals all daily costs into totalActivityCost", () => {
    const budget = calculateBudget(trip);
    const expectedTotal = trip.days.reduce(
      (sum, day) => sum + day.stops.reduce((daySum, stop) => daySum + stop.estimatedCost, 0),
      0,
    );
    expect(budget.totalActivityCost).toBe(expectedTotal);
  });

  it("uses the AI-provided min/max when present", () => {
    const budget = calculateBudget(trip);
    expect(budget.minimumBudget).toBe(trip.estimatedBudget.minimum);
    expect(budget.maximumBudget).toBe(trip.estimatedBudget.maximum);
  });

  it("falls back to the computed total when min/max are zero", () => {
    const tripWithoutBudget = { ...trip, estimatedBudget: { minimum: 0, maximum: 0 } };
    const budget = calculateBudget(tripWithoutBudget);
    expect(budget.minimumBudget).toBe(budget.totalActivityCost);
    expect(budget.maximumBudget).toBe(budget.totalActivityCost);
  });

  it("recomputes cost after a stop is edited, not just from the original AI estimate", () => {
    const edited = structuredClone(trip);
    edited.days[0].stops[0].estimatedCost = 999_999;
    const budget = calculateBudget(edited);
    expect(budget.dailyCosts[0].cost).toBeGreaterThanOrEqual(999_999);
  });
});
