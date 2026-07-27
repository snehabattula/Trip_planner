import type { ApiResponse, GenerateTripRequest } from "../types/trip";
import type { TripInput } from "../schemas/tripSchema";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const HARD_TIMEOUT_MS = 45_000;

/** Combines the caller's abort signal (cancel-on-new-request) with a hard ceiling, so a hung server can never leave a request pending forever. */
function withHardTimeout(signal: AbortSignal): AbortSignal {
  if (typeof AbortSignal.any !== "function" || typeof AbortSignal.timeout !== "function") {
    return signal;
  }
  return AbortSignal.any([signal, AbortSignal.timeout(HARD_TIMEOUT_MS)]);
}

async function postJson<T>(path: string, body: unknown, signal: AbortSignal): Promise<ApiResponse<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: withHardTimeout(signal),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: "We couldn't reach the server. Check your connection and try again.",
      },
    };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return {
      success: false,
      error: {
        code: "INVALID_RESPONSE",
        message: "The server returned an unexpected response. Please try again.",
      },
    };
  }

  if (isApiResponseShape<T>(payload)) {
    return payload;
  }

  return {
    success: false,
    error: {
      code: "INVALID_RESPONSE",
      message: "The server returned an unexpected response. Please try again.",
    },
  };
}

function isApiResponseShape<T>(value: unknown): value is ApiResponse<T> {
  return typeof value === "object" && value !== null && "success" in value;
}

export function generateTrip(body: GenerateTripRequest, signal: AbortSignal) {
  return postJson<TripInput>("/api/trips/generate", body, signal);
}

export function refineTrip(body: { trip: TripInput; instruction: string }, signal: AbortSignal) {
  return postJson<TripInput>("/api/trips/refine", body, signal);
}

export function regenerateDay(body: { trip: TripInput; dayId: string }, signal: AbortSignal) {
  return postJson<TripInput>("/api/trips/regenerate-day", body, signal);
}
