import { z } from "zod";
import { tripSchema } from "./tripSchema";

/** Body validation for incoming API requests — distinct from `tripSchema.ts`, which validates Gemini's output. */
export const preferencesSchema = z.object({
  destination: z.string().max(100).optional(),
  numberOfDays: z.number().int().min(1).max(30).optional(),
  startDate: z.string().max(30).optional(),
  numberOfTravelers: z.number().int().min(1).max(20).optional(),
  budgetLevel: z.string().max(30).optional(),
  travelPace: z.string().max(30).optional(),
  interests: z.array(z.string().max(40)).max(20).optional(),
  additionalPreferences: z.string().max(500).optional(),
});

export const generateTripRequestSchema = z.object({
  prompt: z
    .string()
    .min(10, "Please describe your trip in a bit more detail.")
    .max(2000, "That description is too long — please keep it under 2000 characters."),
  preferences: preferencesSchema.optional(),
});

export const refineTripRequestSchema = z.object({
  trip: tripSchema,
  instruction: z
    .string()
    .min(3, "Please describe what you'd like to change.")
    .max(500, "Please keep the refinement instruction under 500 characters."),
});

export const regenerateDayRequestSchema = z.object({
  trip: tripSchema,
  dayId: z.string().min(1, "dayId is required"),
});

export type GenerateTripRequestBody = z.infer<typeof generateTripRequestSchema>;
export type RefineTripRequestBody = z.infer<typeof refineTripRequestSchema>;
export type RegenerateDayRequestBody = z.infer<typeof regenerateDayRequestSchema>;
