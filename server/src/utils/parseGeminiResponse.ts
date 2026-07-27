import { AppError } from "./apiError";

/**
 * Gemini is instructed to return raw JSON, but models sometimes wrap it in
 * ```json fences anyway (or plain ``` fences). Strip those defensively
 * before parsing rather than trusting the instruction was followed.
 */
function stripMarkdownFences(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

export function parseGeminiResponse(rawText: string): unknown {
  const cleaned = stripMarkdownFences(rawText);

  if (!cleaned) {
    throw new AppError("INVALID_AI_RESPONSE", "The AI returned an empty response.", 502);
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError("INVALID_AI_RESPONSE", "The AI response was not valid JSON.", 502);
  }
}
