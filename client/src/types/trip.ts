import type { DayInput, EstimatedBudget, StopInput, TripInput } from "../schemas/tripSchema";

export type { EstimatedBudget };

/**
 * "Completed", "isCustom" and "isEdited" are editor-only state — Gemini never
 * produces them and the Zod schema never validates them. They're layered on
 * top of the validated AI data once it enters the itinerary editor.
 */
export interface EditableStop extends StopInput {
  completed: boolean;
  isCustom?: boolean;
  isEdited?: boolean;
}

export interface EditableDay extends Omit<DayInput, "stops"> {
  stops: EditableStop[];
}

export interface EditableTrip extends Omit<TripInput, "days"> {
  days: EditableDay[];
}

export type BudgetLevel = "Budget" | "Moderate" | "Premium";
export type TravelPace = "Relaxed" | "Balanced" | "Packed";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface TripPreferences {
  destination?: string;
  numberOfDays?: number;
  startDate?: string;
  numberOfTravelers?: number;
  budgetLevel?: BudgetLevel;
  travelPace?: TravelPace;
  interests?: string[];
  additionalPreferences?: string;
}

export interface GenerateTripRequest {
  prompt: string;
  preferences?: TripPreferences;
}

export interface SavedTrip {
  id: string;
  name: string;
  savedAt: string;
  originalTrip: EditableTrip;
  currentTrip: EditableTrip;
}
