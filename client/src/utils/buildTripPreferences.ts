import type { TripFormValues } from "../schemas/tripSchema";
import type { TripPreferences } from "../types/trip";

/** Only include fields the user actually filled in — the backend prompt treats an absent field as "no preference", not as a value to satisfy. */
export function buildTripPreferences(values: TripFormValues): TripPreferences | undefined {
  const preferences: TripPreferences = {};

  if (values.destination) preferences.destination = values.destination;
  if (values.numberOfDays) preferences.numberOfDays = values.numberOfDays;
  if (values.startDate) preferences.startDate = values.startDate;
  if (values.numberOfTravelers) preferences.numberOfTravelers = values.numberOfTravelers;
  if (values.budgetLevel) preferences.budgetLevel = values.budgetLevel;
  if (values.travelPace) preferences.travelPace = values.travelPace;
  if (values.interests?.length) preferences.interests = values.interests;
  if (values.additionalPreferences) preferences.additionalPreferences = values.additionalPreferences;

  return Object.keys(preferences).length > 0 ? preferences : undefined;
}
