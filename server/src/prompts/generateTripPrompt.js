const { TRIP_JSON_CONTRACT } = require("./jsonContract");

function formatPreferences(preferences) {
  if (!preferences) return "";
  const lines = [];
  if (preferences.destination) lines.push(`- Destination: ${preferences.destination}`);
  if (preferences.numberOfDays) lines.push(`- Number of days: ${preferences.numberOfDays}`);
  if (preferences.startDate) lines.push(`- Start date: ${preferences.startDate}`);
  if (preferences.numberOfTravelers) lines.push(`- Number of travelers: ${preferences.numberOfTravelers}`);
  if (preferences.budgetLevel) lines.push(`- Budget level: ${preferences.budgetLevel}`);
  if (preferences.travelPace) lines.push(`- Travel pace: ${preferences.travelPace}`);
  if (preferences.interests?.length) lines.push(`- Interests: ${preferences.interests.join(", ")}`);
  if (preferences.additionalPreferences) lines.push(`- Additional preferences: ${preferences.additionalPreferences}`);
  return lines.length
    ? `\nStructured preferences (use these to fill in gaps or resolve conflicts with the free-text request below):\n${lines.join("\n")}\n`
    : "";
}

function buildGenerateTripPrompt({ prompt, preferences }) {
  return `You are a professional trip-planning assistant. Turn the traveler's request into a complete, realistic, day-by-day travel itinerary.

Traveler's request:
"""
${prompt}
"""
${formatPreferences(preferences)}
${TRIP_JSON_CONTRACT}`;
}

module.exports = { buildGenerateTripPrompt };
