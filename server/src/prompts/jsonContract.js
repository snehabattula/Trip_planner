/** Shared JSON shape + ground rules injected into every Gemini prompt, so generate/refine/regenerate all target the same contract the Zod schemas validate. */
const TRIP_JSON_SCHEMA_EXAMPLE = `{
  "tripTitle": "Jaipur Heritage Escape",
  "destination": "Jaipur",
  "numberOfDays": 3,
  "numberOfTravelers": 2,
  "travelStyle": "Balanced",
  "budgetLevel": "Moderate",
  "currency": "INR",
  "summary": "A three-day cultural and historical trip through Jaipur.",
  "estimatedBudget": { "minimum": 18000, "maximum": 25000 },
  "days": [
    {
      "id": "day-1",
      "dayNumber": 1,
      "title": "Old Jaipur and Royal Heritage",
      "summary": "Explore Jaipur's historic center and famous palaces.",
      "estimatedDailyCost": 4500,
      "stops": [
        {
          "id": "day-1-stop-1",
          "time": "09:00",
          "title": "Hawa Mahal",
          "category": "Sightseeing",
          "description": "Visit Jaipur's iconic palace and explore the nearby market.",
          "durationMinutes": 90,
          "estimatedCost": 200,
          "travelMinutesFromPrevious": 0,
          "tips": ["Arrive early to avoid crowds.", "The best exterior photographs are taken from across the street."],
          "notes": ""
        }
      ]
    }
  ],
  "travelTips": ["Carry drinking water.", "Keep digital and physical copies of important documents."],
  "warnings": ["Verify attraction opening hours before visiting."]
}`;

const TRIP_JSON_RULES = `Rules you must follow:
- Return ONLY valid JSON matching the shape above exactly. No markdown code fences, no explanations, no greetings, no extra text before or after the JSON.
- "category" must be exactly one of: Sightseeing, Food, Travel, Shopping, Activity, Hotel, Relaxation, Nightlife.
- Match the requested number of days exactly.
- Avoid duplicate places within the itinerary unless there's a genuinely good reason to revisit.
- Create a realistic activity sequence and consider travel time between activities (use "travelMinutesFromPrevious").
- Include meal and rest breaks — don't pack every hour with activities.
- Respect the traveler's budget level and stated preferences.
- Use realistic, varied durations for each stop.
- Clearly this is an estimate: never claim real-time availability, never claim a booking was made, and never present prices as guaranteed.
- Use stable, unique string ids for every day and stop (e.g. "day-1", "day-1-stop-1").
- Return empty arrays instead of omitting optional array fields like "tips", "travelTips", or "warnings" — never omit them entirely.
- All numeric fields (durationMinutes, estimatedCost, travelMinutesFromPrevious, estimatedDailyCost, minimum, maximum) must be plain numbers, not strings.`;

const TRIP_JSON_CONTRACT = `Respond with JSON matching exactly this structure:
${TRIP_JSON_SCHEMA_EXAMPLE}

${TRIP_JSON_RULES}`;

module.exports = { TRIP_JSON_SCHEMA_EXAMPLE, TRIP_JSON_RULES, TRIP_JSON_CONTRACT };
