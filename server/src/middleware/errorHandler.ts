import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/apiError";

/** Last middleware in the chain — the only place that writes error responses, so no route ever leaks a stack trace or raw error message to the client. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, error: { code: err.code, message: err.message } });
    return;
  }

  // Malformed JSON body from express.json()
  if (err instanceof SyntaxError && "body" in (err as object)) {
    res.status(400).json({
      success: false,
      error: { code: "INVALID_INPUT", message: "The request body was not valid JSON." },
    });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "Something went wrong on our end. Please try again." },
  });
};
