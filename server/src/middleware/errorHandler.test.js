import { describe, expect, it, vi } from "vitest";
import { errorHandler } from "./errorHandler.js";
import { AppError } from "../utils/apiError.js";

function createMockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("errorHandler", () => {
  it("maps an AppError to its own status code and code/message", () => {
    const res = createMockRes();
    errorHandler(new AppError("RATE_LIMITED", "Slow down.", 429), {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { code: "RATE_LIMITED", message: "Slow down." },
    });
  });

  it("maps a malformed-JSON body SyntaxError to a 400 INVALID_INPUT", () => {
    const res = createMockRes();
    const syntaxErr = new SyntaxError("Unexpected token");
    syntaxErr.body = "{bad json";
    errorHandler(syntaxErr, {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, error: expect.objectContaining({ code: "INVALID_INPUT" }) }),
    );
  });

  it("never leaks the raw error message or stack for an unexpected error", () => {
    const res = createMockRes();
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(new Error("a secret internal detail, e.g. a DB connection string"), {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    const payload = res.json.mock.calls[0][0];
    expect(payload.success).toBe(false);
    expect(payload.error.code).toBe("INTERNAL_ERROR");
    expect(JSON.stringify(payload)).not.toContain("secret internal detail");
    expect(payload.error.message).not.toMatch(/at .*\(.*:\d+:\d+\)/); // no stack trace shape

    consoleSpy.mockRestore();
  });
});
