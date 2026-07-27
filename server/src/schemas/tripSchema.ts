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
] as const;

/**
 * Mirrors client/src/schemas/tripSchema.ts. The server validates Gemini's
 * output independently of the client — never trust the AI, and never trust
 * that the client's copy of this schema hasn't drifted. Non-critical fields
 * fall back with `.catch()`; critical identity fields (title, destination,
 * days array, stop title) have no fallback, so a missing value fails
 * validation and the request is rejected with INVALID_AI_RESPONSE.
 */
export const stopSchema = z.object({
  id: z.string().catch(""),
  time: z.string().catch(""),
  title: z.string().min(1, "Stop title is required"),
  category: z.enum(STOP_CATEGORIES).catch("Activity"),
  description: z.string().catch(""),
  durationMinutes: z.number().nonnegative().catch(30),
  estimatedCost: z.number().nonnegative().catch(0),
  travelMinutesFromPrevious: z.number().nonnegative().catch(0),
  tips: z.array(z.string()).catch([]),
  notes: z.string().catch(""),
});

export const daySchema = z.object({
  id: z.string().catch(""),
  dayNumber: z.number().int().positive().catch(1),
  title: z.string().catch(""),
  summary: z.string().catch(""),
  estimatedDailyCost: z.number().nonnegative().catch(0),
  stops: z.array(stopSchema).catch([]),
});

export const estimatedBudgetSchema = z.object({
  minimum: z.number().nonnegative().catch(0),
  maximum: z.number().nonnegative().catch(0),
});

export const tripSchema = z.object({
  tripTitle: z.string().min(1, "Trip title is required"),
  destination: z.string().min(1, "Destination is required"),
  numberOfDays: z.number().int().positive().catch(0),
  numberOfTravelers: z.number().int().positive().catch(1),
  travelStyle: z.string().catch("Balanced"),
  budgetLevel: z.string().catch("Moderate"),
  currency: z.string().catch("INR"),
  summary: z.string().catch(""),
  estimatedBudget: estimatedBudgetSchema.catch({ minimum: 0, maximum: 0 }),
  days: z.array(daySchema).min(1, "Trip must include at least one day"),
  travelTips: z.array(z.string()).catch([]),
  warnings: z.array(z.string()).catch([]),
});

export type Stop = z.infer<typeof stopSchema>;
export type Day = z.infer<typeof daySchema>;
export type EstimatedBudget = z.infer<typeof estimatedBudgetSchema>;
export type Trip = z.infer<typeof tripSchema>;
