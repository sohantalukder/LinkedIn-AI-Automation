import type { Request, Response } from "express";
import {
  generateContentOnly,
  generateFullDraft,
  generateImageOnly,
  regenerateDraftContent,
  regenerateDraftImage
} from "../services/generation.service.js";
import { getGenerationUsage } from "../services/generation-usage.service.js";
import { createTrainingData, deleteTrainingData, listTrainingData } from "../services/training-data.service.js";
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

export async function usage(req: Request, res: Response) {
  const stats = await getGenerationUsage(req.user!.userId);
  return sendSuccess(res, stats);
}

export async function trainingData(req: Request, res: Response) {
  const files = await listTrainingData(req.user!.userId);
  return sendSuccess(res, files);
}

export async function uploadTrainingData(req: Request, res: Response) {
  const file = await createTrainingData(req.user!.userId, req.body);
  return sendSuccess(res, file, 201);
}

export async function removeTrainingData(req: Request, res: Response) {
  const result = await deleteTrainingData(req.user!.userId, String(req.params.id));
  return sendSuccess(res, result);
}

export async function regenerateContent(req: Request, res: Response) {
  const draft = await regenerateDraftContent(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}

export async function regenerateImage(req: Request, res: Response) {
  const draft = await regenerateDraftImage(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}
