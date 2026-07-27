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
 * Non-critical fields fall back with `.catch()` so a mostly-good AI response
 * still renders. Critical identity fields (title, destination, days array,
 * stop title) have no fallback — a missing value fails validation, which is
 * how we decide whether to reject the whole response.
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
  startDate: z.string().optional(),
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
