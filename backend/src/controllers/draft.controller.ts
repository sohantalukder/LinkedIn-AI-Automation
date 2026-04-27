import type { Request, Response } from "express";
import * as draftService from "../services/draft.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function create(req: Request, res: Response) {
  const draft = await draftService.createDraft(req.user!.userId, req.body);
  return sendSuccess(res, draft, 201);
}

export async function list(req: Request, res: Response) {
  const drafts = await draftService.listDrafts(req.user!.userId, req.query.status as string | undefined);
  return sendSuccess(res, drafts);
}

export async function get(req: Request, res: Response) {
  const draft = await draftService.getDraftDetailsForUser(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}

export async function update(req: Request, res: Response) {
  const draft = await draftService.updateDraft(req.user!.userId, String(req.params.id), req.body);
  return sendSuccess(res, draft);
}

export async function remove(req: Request, res: Response) {
  const result = await draftService.deleteDraft(req.user!.userId, String(req.params.id));
  return sendSuccess(res, result);
}

export async function approve(req: Request, res: Response) {
  const draft = await draftService.approveDraft(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}

export async function reject(req: Request, res: Response) {
  const draft = await draftService.rejectDraft(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}

export async function restoreVersion(req: Request, res: Response) {
  const draft = await draftService.restoreDraftVersion(req.user!.userId, String(req.params.id), String(req.params.versionId));
  return sendSuccess(res, draft);
}
