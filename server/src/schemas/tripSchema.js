import { z } from "zod";

export const STOP_CATEGORIES = [
  "Sightseeing",
  "Food",
  "Travel",
  "Shopping",
  "Activity",
  "Hotel",
  "Relaxation",
  "Nightlife",
];

/**
 * Mirrors client/src/schemas/tripSchema.ts. The server validates Gemini's
 * output independently of the client — never trust the AI, and never trust
 * that the client's copy of this schema hasn't drifted.
 *
 * Only the fields the brief explicitly calls "non-critical" get a `.catch()`
 * default: empty tips/warnings arrays, empty notes, and zero travel time.
 * Everything else — including numeric fields like cost/duration — has no
 * fallback, so a wrong type or a missing critical field (title, destination,
 * days array, stop title) fails validation instead of silently coercing.
 * That failure is what tells the route layer to reject the AI response.
 *
 * Note: `.catch()` on an *array* field would swallow a single invalid item
 * (e.g. one stop missing its title) by replacing the *whole array* with the
 * fallback — silently discarding every other valid stop in that day rather
 * than rejecting. So arrays of nested objects (`stops`) must never use
 * `.catch()`; only arrays of primitives (`tips`, `warnings`) are safe to.
 */
export const stopSchema = z.object({
  id: z.string().catch(""),
  time: z.string().catch(""),
  title: z.string().min(1, "Stop title is required"),
  category: z.enum(STOP_CATEGORIES).catch("Activity"),
  description: z.string().catch(""),
  durationMinutes: z.number().nonnegative(),
  estimatedCost: z.number().nonnegative(),
  travelMinutesFromPrevious: z.number().nonnegative().catch(0),
  tips: z.array(z.string()).catch([]),
  notes: z.string().catch(""),
});

export const daySchema = z.object({
  id: z.string().catch(""),
  dayNumber: z.number().int().positive(),
  title: z.string().catch(""),
  summary: z.string().catch(""),
  estimatedDailyCost: z.number().nonnegative(),
  stops: z.array(stopSchema),
});

export const estimatedBudgetSchema = z.object({
  minimum: z.number().nonnegative(),
  maximum: z.number().nonnegative(),
});

export const tripSchema = z.object({
  tripTitle: z.string().min(1, "Trip title is required"),
  destination: z.string().min(1, "Destination is required"),
  numberOfDays: z.number().int().positive(),
  numberOfTravelers: z.number().int().positive(),
  travelStyle: z.string().catch("Balanced"),
  budgetLevel: z.string().catch("Moderate"),
  currency: z.string().catch("INR"),
  summary: z.string().catch(""),
  estimatedBudget: estimatedBudgetSchema.catch({ minimum: 0, maximum: 0 }),
  days: z.array(daySchema).min(1, "Trip must include at least one day"),
  travelTips: z.array(z.string()).catch([]),
  warnings: z.array(z.string()).catch([]),
});
