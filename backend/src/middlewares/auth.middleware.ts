import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../services/token.service.js";
import { AppError } from "../utils/errors.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) throw new AppError("Missing bearer token", 401, "UNAUTHORIZED");
  req.user = verifyAccessToken(token);
  next();
}

