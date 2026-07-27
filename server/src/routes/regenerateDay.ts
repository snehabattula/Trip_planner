import { Router } from "express";
import { regenerateDayRequestSchema } from "../schemas/requestSchema";
import { daySchema } from "../schemas/tripSchema";
import { buildRegenerateDayPrompt } from "../prompts/regenerateDayPrompt";
import { generateJson } from "../services/geminiService";
import { parseGeminiResponse } from "../utils/parseGeminiResponse";
import { AppError } from "../utils/apiError";
import { asyncHandler } from "../utils/asyncHandler";

export const regenerateDayRouter = Router();

regenerateDayRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsedRequest = regenerateDayRequestSchema.safeParse(req.body);
    if (!parsedRequest.success) {
      throw new AppError("INVALID_INPUT", parsedRequest.error.issues[0]?.message ?? "Invalid request.", 400);
    }

    const { trip, dayId } = parsedRequest.data;
    const targetDay = trip.days.find((day) => day.id === dayId);
    if (!targetDay) {
      throw new AppError("NOT_FOUND", "That day is no longer part of this itinerary.", 404);
    }

    const prompt = buildRegenerateDayPrompt(trip, targetDay);
    const rawText = await generateJson(prompt);
    const json = parseGeminiResponse(rawText);

    const parsedDay = daySchema.safeParse(json);
    if (!parsedDay.success) {
      throw new AppError(
        "INVALID_AI_RESPONSE",
        "We could not regenerate that day. Please retry.",
        502,
      );
    }

    // Merge in code rather than trusting a full-trip response — this is what
    // guarantees the other days can never be silently altered by the model.
    const updatedTrip = {
      ...trip,
      days: trip.days.map((day) => (day.id === dayId ? parsedDay.data : day)),
    };

    res.json({ success: true, data: updatedTrip });
  }),
);
