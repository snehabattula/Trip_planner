import { afterEach, describe, expect, it, vi } from "vitest";
import { generateTrip } from "./tripApi";

describe("tripApi error handling", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns a NETWORK_ERROR envelope when fetch throws (e.g. backend unavailable)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    const result = await generateTrip({ prompt: "Plan a trip" }, new AbortController().signal);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe("NETWORK_ERROR");
    }
  });

  it("returns an INVALID_RESPONSE envelope when the server sends non-JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.reject(new SyntaxError("Unexpected token")),
      }),
    );

    const result = await generateTrip({ prompt: "Plan a trip" }, new AbortController().signal);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe("INVALID_RESPONSE");
    }
  });

  it("returns an INVALID_RESPONSE envelope when the JSON body doesn't match the ApiResponse shape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ unexpected: "shape" }),
      }),
    );

    const result = await generateTrip({ prompt: "Plan a trip" }, new AbortController().signal);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe("INVALID_RESPONSE");
    }
  });

  it("passes through the server's own error envelope unchanged", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () =>
          Promise.resolve({ success: false, error: { code: "RATE_LIMITED", message: "Too many requests." } }),
      }),
    );

    const result = await generateTrip({ prompt: "Plan a trip" }, new AbortController().signal);

    expect(result).toEqual({ success: false, error: { code: "RATE_LIMITED", message: "Too many requests." } });
  });

  it("rethrows AbortError instead of swallowing it into an error envelope", async () => {
    const abortError = new DOMException("aborted", "AbortError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));

    await expect(generateTrip({ prompt: "Plan a trip" }, new AbortController().signal)).rejects.toThrow(
      "aborted",
    );
  });
});
