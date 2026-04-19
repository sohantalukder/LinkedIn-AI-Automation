import type { Request, Response } from "express";
import {
  generateContentOnly,
  generateFullDraft,
  generateImageOnly,
  regenerateDraftContent,
  regenerateDraftImage
} from "../services/generation.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function generateContent(req: Request, res: Response) {
  const content = await generateContentOnly(req.body);
  return sendSuccess(res, content);
}

export async function generateImage(req: Request, res: Response) {
  const image = await generateImageOnly(req.body.imagePrompt);
  return sendSuccess(res, image);
}

export async function generateFull(req: Request, res: Response) {
  const draft = await generateFullDraft(req.user!.userId, req.body);
  return sendSuccess(res, draft, 201);
}

export async function regenerateContent(req: Request, res: Response) {
  const draft = await regenerateDraftContent(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}

export async function regenerateImage(req: Request, res: Response) {
  const draft = await regenerateDraftImage(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}
