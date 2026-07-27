import { GoogleGenAI } from "@google/genai";
import { AppError } from "../utils/apiError";

const REQUEST_TIMEOUT_MS = 30_000;

let cachedClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AppError(
      "AI_SERVICE_ERROR",
      "The AI service is not configured on the server. Add GEMINI_API_KEY to server/.env.",
      503,
    );
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

function timeoutRejection(): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new AppError("TIMEOUT", "The AI took too long to respond. Please try again.", 504));
    }, REQUEST_TIMEOUT_MS);
  });
}

/**
 * The SDK's own `config.httpOptions.timeout` is known to be unreliable, so
 * we race the call against our own timer instead of trusting it — this
 * guarantees the Express response always completes within ~30s even if the
 * underlying Gemini call hangs.
 */
export async function generateJson(prompt: string): Promise<string> {
  const ai = getClient();
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  let response: Awaited<ReturnType<typeof ai.models.generateContent>>;
  try {
    response = await Promise.race([
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      }),
      timeoutRejection(),
    ]);
  } catch (err) {
    if (err instanceof AppError) throw err;

    const status = (err as { status?: number } | undefined)?.status;
    if (status === 429) {
      throw new AppError(
        "RATE_LIMITED",
        "The AI service is receiving too many requests right now. Please wait a moment and try again.",
        429,
      );
    }
    throw new AppError("AI_SERVICE_ERROR", "The AI service could not process this request. Please try again.", 502);
  }

  const text = response.text;
  if (!text || !text.trim()) {
    throw new AppError("INVALID_AI_RESPONSE", "The AI returned an empty response.", 502);
  }
  return text;
}
