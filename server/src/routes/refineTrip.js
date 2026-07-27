import { Router } from "express";
import { refineTripRequestSchema } from "../schemas/requestSchema.js";
import { tripSchema } from "../schemas/tripSchema.js";
import { buildRefineTripPrompt } from "../prompts/refineTripPrompt.js";
import { generateJson } from "../services/geminiService.js";
import { parseGeminiResponse } from "../utils/parseGeminiResponse.js";
import { AppError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const refineTripRouter = Router();

refineTripRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsedRequest = refineTripRequestSchema.safeParse(req.body);
    if (!parsedRequest.success) {
      throw new AppError("INVALID_INPUT", parsedRequest.error.issues[0]?.message ?? "Invalid request.", 400);
    }

    const prompt = buildRefineTripPrompt(parsedRequest.data.trip, parsedRequest.data.instruction);
    const rawText = await generateJson(prompt);
    const json = parseGeminiResponse(rawText);

    const parsedTrip = tripSchema.safeParse(json);
    if (!parsedTrip.success) {
      throw new AppError(
        "INVALID_AI_RESPONSE",
        "We could not apply that change. Please retry or try rephrasing the request.",
        502,
      );
    }

    res.json({ success: true, data: parsedTrip.data });
  }),
);
