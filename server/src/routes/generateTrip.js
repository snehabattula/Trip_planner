const { Router } = require("express");
const { generateTripRequestSchema } = require("../schemas/requestSchema");
const { tripSchema } = require("../schemas/tripSchema");
const { buildGenerateTripPrompt } = require("../prompts/generateTripPrompt");
const { generateJson } = require("../services/geminiService");
const { parseGeminiResponse } = require("../utils/parseGeminiResponse");
const { AppError } = require("../utils/apiError");
const { asyncHandler } = require("../utils/asyncHandler");

const generateTripRouter = Router();

generateTripRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsedRequest = generateTripRequestSchema.safeParse(req.body);
    if (!parsedRequest.success) {
      throw new AppError("INVALID_INPUT", parsedRequest.error.issues[0]?.message ?? "Invalid request.", 400);
    }

    const prompt = buildGenerateTripPrompt(parsedRequest.data);
    const rawText = await generateJson(prompt);
    const json = parseGeminiResponse(rawText);

    const parsedTrip = tripSchema.safeParse(json);
    if (!parsedTrip.success) {
      throw new AppError(
        "INVALID_AI_RESPONSE",
        "We could not create a valid itinerary from the AI response. Please retry or adjust your trip description.",
        502,
      );
    }

    res.json({ success: true, data: parsedTrip.data });
  }),
);

module.exports = { generateTripRouter };
