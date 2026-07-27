import { useState } from "react";
import { useAbortableAction } from "./useAbortableAction";
import { generateTrip as generateTripRequest } from "../services/tripApi";
import { tripSchema, type TripInput } from "../schemas/tripSchema";
import type { GenerateTripRequest } from "../types/trip";

const DEFAULT_ERROR_MESSAGE =
  "We could not create a valid itinerary from the AI response. Please retry or adjust your trip description.";

export function useTripGenerator() {
  const { status, run, cancel } = useAbortableAction<TripInput>();
  const [errorMessage, setErrorMessage] = useState(DEFAULT_ERROR_MESSAGE);

  const generate = async (body: GenerateTripRequest): Promise<TripInput | null> => {
    try {
      return await run(async (signal) => {
        const response = await generateTripRequest(body, signal);
        if (!response.success) throw new Error(response.error.message);

        const parsed = tripSchema.safeParse(response.data);
        if (!parsed.success) throw new Error(DEFAULT_ERROR_MESSAGE);

        return parsed.data;
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : DEFAULT_ERROR_MESSAGE);
      return null;
    }
  };

  return { status, errorMessage, generate, cancel };
}
