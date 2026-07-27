/** Thrown anywhere in the request pipeline; errorHandler.js turns it into the `{success:false, error}` envelope and never leaks anything else. */
export class AppError extends Error {
  constructor(code, message, statusCode) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
  }
}
