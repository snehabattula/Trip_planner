import type { Trip } from "../schemas/tripSchema";
import { TRIP_JSON_CONTRACT } from "./jsonContract";

export function buildRefineTripPrompt(trip: Trip, instruction: string): string {
  return `You are refining an existing trip itinerary based on the traveler's feedback. Do not turn this into a conversation — just apply the change and return the complete, updated itinerary.

Current itinerary (JSON):
${JSON.stringify(trip)}

Traveler's requested change:
"""
${instruction}
"""

Apply this change across the itinerary. Keep everything else as close to the original as possible unless the change reasonably requires broader adjustments (for example, re-balancing daily costs after swapping a restaurant). Keep the same number of days unless the instruction explicitly asks to add or remove days. Reuse the existing "id" values for days and stops that are unchanged; only invent new ids for genuinely new days or stops.

${TRIP_JSON_CONTRACT}`;
}
