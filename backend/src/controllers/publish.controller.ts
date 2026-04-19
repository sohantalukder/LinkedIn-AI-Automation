import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import { publishDraftToLinkedIn } from "../services/linkedin-publish.service.js";
import { enqueuePublishJob } from "../services/queue.service.js";
import { scheduleDraft } from "../services/draft.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function publishNow(req: Request, res: Response) {
  const draft = await publishDraftToLinkedIn(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}

export async function schedule(req: Request, res: Response) {
  const scheduledAt = new Date(req.body.scheduledAt);
  const draft = await scheduleDraft(req.user!.userId, String(req.params.id), scheduledAt);
  await enqueuePublishJob(
    { userId: req.user!.userId, draftId: draft.id },
    Math.max(scheduledAt.getTime() - Date.now(), 0)
  );
  return sendSuccess(res, draft);
}

export async function retry(req: Request, res: Response) {
  const draft = await publishDraftToLinkedIn(req.user!.userId, String(req.params.id));
  return sendSuccess(res, draft);
}

export async function history(req: Request, res: Response) {
  const drafts = await prisma.draft.findMany({
    where: {
      userId: req.user!.userId,
      OR: [{ postedAt: { not: null } }, { status: "FAILED" }]
    },
    include: { publishLogs: true },
    orderBy: { updatedAt: "desc" }
  });
  return sendSuccess(res, drafts);
}
