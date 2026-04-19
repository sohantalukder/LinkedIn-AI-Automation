import type { Request, Response } from "express";
import { env } from "../config/env.js";
import * as authService from "../services/auth.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

const refreshCookie = "refreshToken";

function setRefreshCookie(res: Response, token: string) {
  res.cookie(refreshCookie, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(refreshCookie);
}

export async function signup(req: Request, res: Response) {
  const result = await authService.signup(req.body);
  setRefreshCookie(res, result.refreshToken);
  return sendSuccess(res, { user: result.user, accessToken: result.accessToken }, 201);
}

export async function login(req: Request, res: Response) {
  const result = await authService.login(req.body);
  setRefreshCookie(res, result.refreshToken);
  return sendSuccess(res, { user: result.user, accessToken: result.accessToken });
}

export async function refresh(req: Request, res: Response) {
  const result = await authService.refresh(req.cookies?.[refreshCookie]);
  setRefreshCookie(res, result.refreshToken);
  return sendSuccess(res, { accessToken: result.accessToken });
}

export async function logout(req: Request, res: Response) {
  await authService.logout(req.cookies?.[refreshCookie]);
  clearRefreshCookie(res);
  return sendSuccess(res, { loggedOut: true });
}

export async function me(req: Request, res: Response) {
  const user = await authService.getMe(req.user!.userId);
  return sendSuccess(res, user);
}

