import type { NextFunction, Request, RequestHandler, Response } from "express";

/** Express 5 forwards rejected async handlers to error middleware automatically; this wrapper just makes that explicit and keeps route files free of try/catch boilerplate. */
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}
