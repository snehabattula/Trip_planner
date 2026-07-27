import type { Day, Trip } from "../schemas/tripSchema";

/**
 * Deliberately asks for just the one day's JSON, not the whole trip — a
 * smaller, more focused prompt is more reliable, and the route layer merges
 * the result back into the full trip in code afterward. That merge (rather
 * than trusting the model to echo back every other day untouched) is what
 * guarantees the rest of the itinerary can never be silently mutated.
 */
export function buildRegenerateDayPrompt(trip: Trip, day: Day): string {
  const otherDaysSummary = trip.days
    .filter((d) => d.id !== day.id)
    .map((d) => `Day ${d.dayNumber} (${d.title}): ${d.stops.map((s) => s.title).join(", ") || "(no stops)"}`)
    .join("\n");

  return `You are regenerating a single day of an existing trip itinerary. Create a fresh version of just this one day.

Trip context:
- Destination: ${trip.destination}
- Travel style: ${trip.travelStyle}
- Budget level: ${trip.budgetLevel}
- Currency: ${trip.currency}
- Total trip length: ${trip.numberOfDays} days

Other days in this trip — avoid repeating these same places unless there's a good reason:
${otherDaysSummary || "(no other days)"}

The day to regenerate (for reference — you are replacing this):
${JSON.stringify(day)}

Create a new version of this day with a different, improved plan. Keep "id": "${day.id}" and "dayNumber": ${day.dayNumber} exactly as given. Return ONLY a single JSON object for this one day — not the full trip, not wrapped in an array, no markdown code fences, no explanation — matching exactly this shape:

{
  "id": "${day.id}",
  "dayNumber": ${day.dayNumber},
  "title": "string",
  "summary": "string",
  "estimatedDailyCost": 0,
  "stops": [
    {
      "id": "string (unique, e.g. \\"${day.id}-stop-1\\")",
      "time": "HH:MM",
      "title": "string",
      "category": "Sightseeing | Food | Travel | Shopping | Activity | Hotel | Relaxation | Nightlife",
      "description": "string",
      "durationMinutes": 0,
      "estimatedCost": 0,
      "travelMinutesFromPrevious": 0,
      "tips": ["string"],
      "notes": ""
    }
  ]
}

Rules:
- Return ONLY valid JSON for the single day object above — no markdown fences, no surrounding text.
- Consider realistic travel time between stops and include meal/rest breaks.
- Respect the trip's budget level and travel style.
- Avoid duplicating places already used on other days unless there's a good reason.
- Use stable, unique ids for any stops.
- Never claim real-time availability, a completed booking, or a guaranteed price — these are estimates.
- Return an empty array instead of omitting "tips" if there are none.
- All numeric fields must be plain numbers, not strings.`;
}
