import { DraftStatus, type Prisma } from "@prisma/client";
import { prisma } from "../config/db.js";
import { isFutureDate } from "../utils/date.js";
import { AppError } from "../utils/errors.js";
import type { CreateDraftInput, UpdateDraftInput } from "../validators/draft.validator.js";

export async function createDraft(userId: string, input: CreateDraftInput) {
  return prisma.draft.create({
    data: {
      userId,
      ...input,
      status: input.content || input.imageUrl ? DraftStatus.GENERATED : DraftStatus.DRAFT
    }
  });
}

export async function listDrafts(userId: string, status?: string) {
  const where: Prisma.DraftWhereInput = { userId };
  if (status && status in DraftStatus) where.status = status as DraftStatus;
  return prisma.draft.findMany({ where, orderBy: { updatedAt: "desc" } });
}

export async function getDraftForUser(userId: string, draftId: string) {
  const draft = await prisma.draft.findFirst({ where: { id: draftId, userId } });
  if (!draft) throw new AppError("Draft not found", 404, "DRAFT_NOT_FOUND");
  return draft;
}

export async function getDraftDetailsForUser(userId: string, draftId: string) {
  const draft = await prisma.draft.findFirst({
    where: { id: draftId, userId },
    include: {
      generationLogs: { orderBy: { createdAt: "desc" } },
      publishLogs: { orderBy: { createdAt: "desc" } }
    }
  });
  if (!draft) throw new AppError("Draft not found", 404, "DRAFT_NOT_FOUND");
  return draft;
}

export async function updateDraft(userId: string, draftId: string, input: UpdateDraftInput) {
  const draft = await getDraftForUser(userId, draftId);
  if (draft.status === DraftStatus.POSTED || draft.status === DraftStatus.SCHEDULED) {
    throw new AppError("Posted or scheduled drafts cannot be edited", 409, "DRAFT_LOCKED");
  }
  return prisma.draft.update({ where: { id: draft.id }, data: input });
}

export async function deleteDraft(userId: string, draftId: string) {
  const draft = await getDraftForUser(userId, draftId);
  if (draft.status === DraftStatus.POSTED || draft.status === DraftStatus.SCHEDULED) {
    throw new AppError("Posted or scheduled drafts cannot be deleted", 409, "DRAFT_LOCKED");
  }
  await prisma.draft.delete({ where: { id: draft.id } });
  return { deleted: true };
}

export async function approveDraft(userId: string, draftId: string) {
  const draft = await getDraftForUser(userId, draftId);
  if (
    draft.status !== DraftStatus.GENERATED &&
    draft.status !== DraftStatus.PENDING_APPROVAL &&
    draft.status !== DraftStatus.DRAFT
  ) {
    throw new AppError("Draft cannot be approved in its current state", 409, "INVALID_DRAFT_STATE");
  }
  if (!draft.content) throw new AppError("Draft content is required before approval", 400, "CONTENT_REQUIRED");
  return prisma.draft.update({
    where: { id: draft.id },
    data: { status: DraftStatus.APPROVED, approvedAt: new Date(), errorMessage: null }
  });
}

export async function rejectDraft(userId: string, draftId: string) {
  const draft = await getDraftForUser(userId, draftId);
  return prisma.draft.update({
    where: { id: draft.id },
    data: { status: DraftStatus.DRAFT, approvedAt: null, scheduledAt: null }
  });
}

export async function scheduleDraft(userId: string, draftId: string, scheduledAt: Date) {
  if (!isFutureDate(scheduledAt)) throw new AppError("Schedule time must be in the future", 400, "INVALID_SCHEDULE");
  const draft = await getDraftForUser(userId, draftId);
  if (draft.status !== DraftStatus.APPROVED) {
    throw new AppError("Only approved drafts can be scheduled", 409, "APPROVAL_REQUIRED");
  }
  return prisma.draft.update({
    where: { id: draft.id },
    data: { status: DraftStatus.SCHEDULED, scheduledAt, errorMessage: null }
  });
}

export async function markDraftFailed(draftId: string, message: string) {
  return prisma.draft.update({
    where: { id: draftId },
    data: { status: DraftStatus.FAILED, errorMessage: message }
  });
}
