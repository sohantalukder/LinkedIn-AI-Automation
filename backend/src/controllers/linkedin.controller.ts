import type { Request, Response } from "express";
import { env } from "../config/env.js";
import {
  createLinkedInAuthUrl,
  disconnectLinkedIn,
  getLinkedInStatus,
  handleLinkedInCallback
} from "../services/linkedin-auth.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function connect(req: Request, res: Response) {
  const { url } = createLinkedInAuthUrl(req.user!.userId);
  return sendSuccess(res, { url });
}

export async function callback(req: Request, res: Response) {
  await handleLinkedInCallback(String(req.query.code ?? ""), String(req.query.state ?? ""));
  return res.redirect(`${env.FRONTEND_URL}/dashboard/settings?linkedin=connected`);
}

export async function status(req: Request, res: Response) {
  return sendSuccess(res, await getLinkedInStatus(req.user!.userId));
}

export async function disconnect(req: Request, res: Response) {
  return sendSuccess(res, await disconnectLinkedIn(req.user!.userId));
}

