import { DraftStatus } from "@prisma/client";
import { prisma } from "../config/db.js";
import { enqueuePublishJob } from "./queue.service.js";

export async function enqueueDueScheduledDrafts(now = new Date()) {
  const dueDrafts = await prisma.draft.findMany({
    where: {
      status: DraftStatus.SCHEDULED,
      scheduledAt: { lte: now }
    },
    select: { id: true, userId: true }
  });

  await Promise.all(dueDrafts.map((draft) => enqueuePublishJob({ userId: draft.userId, draftId: draft.id })));
  return { enqueued: dueDrafts.length };
}

