import { describe, expect, it } from "vitest";
import { tripSchema, tripFormSchema } from "./tripSchema";
import { mockTripInput } from "../mocks/mockTrip";
import { getTodayDateString } from "../utils/dateUtils";

describe("tripSchema", () => {
  it("accepts a well-formed trip", () => {
    const result = tripSchema.safeParse(mockTripInput);
    expect(result.success).toBe(true);
  });

  it("fills in defaults for non-critical missing fields", () => {
    const { warnings: _warnings, travelTips: _travelTips, ...rest } = mockTripInput;
    const result = tripSchema.safeParse(rest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.warnings).toEqual([]);
      expect(result.data.travelTips).toEqual([]);
    }
  });

  it("rejects a trip with no title", () => {
    const { tripTitle: _tripTitle, ...rest } = mockTripInput;
    const result = tripSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects a trip with no destination", () => {
    const { destination: _destination, ...rest } = mockTripInput;
    const result = tripSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects a trip with an empty days array", () => {
    const result = tripSchema.safeParse({ ...mockTripInput, days: [] });
    expect(result.success).toBe(false);
  });

  it("rejects a trip where days is not an array", () => {
    const result = tripSchema.safeParse({ ...mockTripInput, days: "day 1" });
    expect(result.success).toBe(false);
  });

  it("rejects a stop with a missing title", () => {
    const withBadStop = structuredClone(mockTripInput);
    // @ts-expect-error deliberately breaking the fixture to test rejection
    delete withBadStop.days[0].stops[0].title;
    const result = tripSchema.safeParse(withBadStop);
    expect(result.success).toBe(false);
  });

  it("rejects wrong data types on numeric fields", () => {
    const withBadCost = structuredClone(mockTripInput) as unknown as Record<string, unknown>;
    (withBadCost.days as Array<{ stops: Array<Record<string, unknown>> }>)[0].stops[0].estimatedCost = "free";
    const result = tripSchema.safeParse(withBadCost);
    expect(result.success).toBe(false);
  });

  it("falls back an unrecognized stop category to Activity instead of rejecting", () => {
    const withUnknownCategory = structuredClone(mockTripInput) as unknown as Record<string, unknown>;
    (withUnknownCategory.days as Array<{ stops: Array<Record<string, unknown>> }>)[0].stops[0].category =
      "Sports";
    const result = tripSchema.safeParse(withUnknownCategory);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.days[0].stops[0].category).toBe("Activity");
    }
  });
});

describe("tripFormSchema startDate", () => {
  const baseValues = { description: "Plan a relaxing week-long trip to the mountains for two people." };

  it("accepts today's date", () => {
    const result = tripFormSchema.safeParse({ ...baseValues, startDate: getTodayDateString() });
    expect(result.success).toBe(true);
  });

  it("accepts a future date", () => {
    const future = new Date();
    future.setDate(future.getDate() + 10);
    const futureStr = future.toISOString().slice(0, 10);
    const result = tripFormSchema.safeParse({ ...baseValues, startDate: futureStr });
    expect(result.success).toBe(true);
  });

  it("rejects a past date", () => {
    const result = tripFormSchema.safeParse({ ...baseValues, startDate: "2020-01-01" });
    expect(result.success).toBe(false);
  });

  it("accepts no start date at all (optional field)", () => {
    const result = tripFormSchema.safeParse(baseValues);
    expect(result.success).toBe(true);
  });
});
