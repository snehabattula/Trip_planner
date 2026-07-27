import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { generateJson } from "./geminiService.js";
import { AppError } from "../utils/apiError.js";

describe("generateJson", () => {
  let originalKey;

  beforeEach(() => {
    originalKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  });

  it("throws a clean AI_SERVICE_ERROR instead of crashing when no API key is configured", async () => {
    try {
      await generateJson("some prompt");
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe("AI_SERVICE_ERROR");
      expect(err.statusCode).toBe(503);
    }
  });
});
