import { describe, expect, it } from "vitest";
import { parseGeminiResponse } from "./parseGeminiResponse.js";
import { AppError } from "./apiError.js";

describe("parseGeminiResponse", () => {
  it("parses plain JSON", () => {
    expect(parseGeminiResponse('{"a":1}')).toEqual({ a: 1 });
  });

  it("strips ```json ... ``` fences before parsing", () => {
    const wrapped = '```json\n{"a":1}\n```';
    expect(parseGeminiResponse(wrapped)).toEqual({ a: 1 });
  });

  it("strips plain ``` ... ``` fences before parsing", () => {
    const wrapped = '```\n{"a":1}\n```';
    expect(parseGeminiResponse(wrapped)).toEqual({ a: 1 });
  });

  it("throws INVALID_AI_RESPONSE for an empty string", () => {
    try {
      parseGeminiResponse("   ");
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe("INVALID_AI_RESPONSE");
    }
  });

  it("throws INVALID_AI_RESPONSE for invalid JSON", () => {
    try {
      parseGeminiResponse("{not valid json");
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe("INVALID_AI_RESPONSE");
    }
  });

  it("throws INVALID_AI_RESPONSE for JSON wrapped in fences that itself is malformed", () => {
    const wrapped = "```json\n{not valid json\n```";
    try {
      parseGeminiResponse(wrapped);
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe("INVALID_AI_RESPONSE");
    }
  });
});
