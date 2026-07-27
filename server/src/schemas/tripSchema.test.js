import { describe, expect, it } from "vitest";
import { tripSchema } from "./tripSchema.js";
import { mockTrip } from "../test/fixtures.js";

describe("tripSchema", () => {
  it("accepts a well-formed trip", () => {
    expect(tripSchema.safeParse(mockTrip).success).toBe(true);
  });

  it("defaults missing tips/warnings/notes to empty rather than rejecting", () => {
    const { warnings, travelTips, ...rest } = mockTrip;
    const result = tripSchema.safeParse(rest);
    expect(result.success).toBe(true);
    expect(result.data.warnings).toEqual([]);
    expect(result.data.travelTips).toEqual([]);
  });

  it("rejects a trip with no title", () => {
    const { tripTitle, ...rest } = mockTrip;
    expect(tripSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects a trip with no destination", () => {
    const { destination, ...rest } = mockTrip;
    expect(tripSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects a trip with an empty days array", () => {
    expect(tripSchema.safeParse({ ...mockTrip, days: [] }).success).toBe(false);
  });

  it("rejects a trip where days is not an array", () => {
    expect(tripSchema.safeParse({ ...mockTrip, days: "day 1" }).success).toBe(false);
  });

  it("rejects a stop with a missing title instead of silently dropping it", () => {
    const broken = structuredClone(mockTrip);
    delete broken.days[0].stops[0].title;
    expect(tripSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects wrong data types on numeric fields", () => {
    const broken = structuredClone(mockTrip);
    broken.days[0].stops[0].estimatedCost = "free";
    expect(tripSchema.safeParse(broken).success).toBe(false);
  });
});
