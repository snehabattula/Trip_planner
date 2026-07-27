export type ApiErrorCode =
  | "INVALID_INPUT"
  | "INVALID_AI_RESPONSE"
  | "AI_SERVICE_ERROR"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";

/** Thrown anywhere in the request pipeline; errorHandler.ts turns it into the `{success:false, error}` envelope and never leaks anything else. */
export class AppError extends Error {
  code: ApiErrorCode;
  statusCode: number;

  constructor(code: ApiErrorCode, message: string, statusCode: number) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
  }
}
