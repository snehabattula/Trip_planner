import { describe, expect, it } from "vitest";
import {
  generateTripRequestSchema,
  refineTripRequestSchema,
  regenerateDayRequestSchema,
} from "./requestSchema.js";
import { mockTrip } from "../test/fixtures.js";

describe("generateTripRequestSchema", () => {
  it("accepts a valid prompt with no preferences", () => {
    expect(generateTripRequestSchema.safeParse({ prompt: "Plan a relaxing weekend in Goa." }).success).toBe(true);
  });

  it("rejects a prompt that's too short", () => {
    expect(generateTripRequestSchema.safeParse({ prompt: "short" }).success).toBe(false);
  });

  it("rejects a missing prompt", () => {
    expect(generateTripRequestSchema.safeParse({}).success).toBe(false);
  });

  it("accepts structured preferences alongside the prompt", () => {
    const result = generateTripRequestSchema.safeParse({
      prompt: "Plan a relaxing weekend in Goa.",
      preferences: { destination: "Goa", numberOfDays: 3, interests: ["Beaches", "Food"] },
    });
    expect(result.success).toBe(true);
  });
});

describe("refineTripRequestSchema", () => {
  it("accepts a valid trip + instruction", () => {
    const result = refineTripRequestSchema.safeParse({ trip: mockTrip, instruction: "Make it cheaper." });
    expect(result.success).toBe(true);
  });

  it("rejects a missing instruction", () => {
    const result = refineTripRequestSchema.safeParse({ trip: mockTrip });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid trip payload", () => {
    const { tripTitle, ...brokenTrip } = mockTrip;
    const result = refineTripRequestSchema.safeParse({ trip: brokenTrip, instruction: "Make it cheaper." });
    expect(result.success).toBe(false);
  });
});

describe("regenerateDayRequestSchema", () => {
  it("accepts a valid trip + dayId", () => {
    const result = regenerateDayRequestSchema.safeParse({ trip: mockTrip, dayId: "day-1" });
    expect(result.success).toBe(true);
  });

  it("rejects a missing dayId", () => {
    const result = regenerateDayRequestSchema.safeParse({ trip: mockTrip });
    expect(result.success).toBe(false);
  });
});
