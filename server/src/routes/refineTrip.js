const { Router } = require("express");
const { refineTripRequestSchema } = require("../schemas/requestSchema");
const { tripSchema } = require("../schemas/tripSchema");
const { buildRefineTripPrompt } = require("../prompts/refineTripPrompt");
const { generateJson } = require("../services/geminiService");
const { parseGeminiResponse } = require("../utils/parseGeminiResponse");
const { AppError } = require("../utils/apiError");
const { asyncHandler } = require("../utils/asyncHandler");

const refineTripRouter = Router();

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

module.exports = { refineTripRouter };
