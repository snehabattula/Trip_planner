import { z } from "zod";
import { getTodayDateString } from "../utils/dateUtils";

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

export const BUDGET_LEVELS = ["Budget", "Moderate", "Premium"] as const;
export const TRAVEL_PACES = ["Relaxed", "Balanced", "Packed"] as const;

export const INTERESTS = [
  "Food",
  "Nature",
  "Adventure",
  "History",
  "Shopping",
  "Nightlife",
  "Beaches",
  "Family-friendly",
  "Photography",
  "Culture",
] as const;

/**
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

export type StopInput = z.infer<typeof stopSchema>;
export type DayInput = z.infer<typeof daySchema>;
export type EstimatedBudget = z.infer<typeof estimatedBudgetSchema>;
export type TripInput = z.infer<typeof tripSchema>;

/** The trip-input form on the client — validated before the request ever leaves the browser. */
export const tripFormSchema = z.object({
  description: z
    .string()
    .min(15, "Tell us a bit more about the trip you have in mind (at least 15 characters).")
    .max(1500, "That's a lot of detail — please keep it under 1500 characters."),
  destination: z.string().max(100).optional(),
  numberOfDays: z.coerce.number().int().min(1).max(30).optional(),
  startDate: z
    .string()
    .optional()
    .refine((value) => !value || value >= getTodayDateString(), {
      message: "Start date can't be in the past.",
    }),
  numberOfTravelers: z.coerce.number().int().min(1).max(20).optional(),
  budgetLevel: z.enum(BUDGET_LEVELS).optional(),
  travelPace: z.enum(TRAVEL_PACES).optional(),
  interests: z.array(z.string()).optional(),
  additionalPreferences: z.string().max(500).optional(),
});

/**
 * `numberOfDays`/`numberOfTravelers` use z.coerce, so the schema's *input*
 * type (raw values React Hook Form holds, e.g. a string from a number
 * input) differs from its *output* type (post-coercion). `useForm` needs
 * the input type; `onSubmit` receives the output type.
 */
export type TripFormInput = z.input<typeof tripFormSchema>;
export type TripFormValues = z.output<typeof tripFormSchema>;

/** Shared fields for the Add/Edit stop modals. */
const stopFormBaseSchema = z.object({
  title: z.string().min(1, "Activity name is required").max(120, "Keep the name under 120 characters."),
  time: z.string().min(1, "Time is required"),
  category: z.enum(STOP_CATEGORIES),
  description: z.string().max(500, "Keep the description under 500 characters.").optional(),
  durationMinutes: z.coerce.number().int().min(0, "Duration can't be negative.").max(1440, "Duration can't exceed 24 hours."),
  estimatedCost: z.coerce.number().min(0, "Cost can't be negative.").max(10_000_000, "That cost looks too high."),
  notes: z.string().max(300, "Keep notes under 300 characters.").optional(),
});

export const addStopFormSchema = stopFormBaseSchema;
export type AddStopFormInput = z.input<typeof addStopFormSchema>;
export type AddStopFormValues = z.output<typeof addStopFormSchema>;

export const editStopFormSchema = stopFormBaseSchema.extend({
  tips: z.string().max(500, "Keep tips under 500 characters.").optional(),
});
export type EditStopFormInput = z.input<typeof editStopFormSchema>;
export type EditStopFormValues = z.output<typeof editStopFormSchema>;
