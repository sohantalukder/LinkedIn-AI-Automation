import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { sendError } from "../utils/apiResponse.js";
import { AppError } from "../utils/errors.js";
import { logger } from "../utils/logger.js";

export function notFoundMiddleware(req: Request, res: Response) {
  return sendError(res, `Route not found: ${req.method} ${req.path}`, "NOT_FOUND", 404);
}

export function errorMiddleware(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return sendError(res, error.issues[0]?.message ?? "Validation failed", "VALIDATION_ERROR", 400);
  }

  if (error instanceof AppError) {
    return sendError(res, error.message, error.code, error.statusCode);
  }

  logger.error("Unhandled error", error);
  return sendError(res, "Internal server error", "INTERNAL_SERVER_ERROR", 500);
}

