import { DraftStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock, enqueuePublishJobMock } = vi.hoisted(() => ({
  prismaMock: {
    draft: {
      findMany: vi.fn()
    }
  },
  enqueuePublishJobMock: vi.fn()
}));

vi.mock("../src/config/db.js", () => ({ prisma: prismaMock }));
vi.mock("../src/services/queue.service.js", () => ({ enqueuePublishJob: enqueuePublishJobMock }));

const scheduleService = await import("../src/services/schedule.service.js");

describe("scheduled draft queueing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("enqueues due scheduled drafts", async () => {
    prismaMock.draft.findMany.mockResolvedValue([{ id: "draft-1", userId: "user-1" }]);

    const result = await scheduleService.enqueueDueScheduledDrafts(new Date("2026-04-21T10:00:00.000Z"));

    expect(result.enqueued).toBe(1);
    expect(prismaMock.draft.findMany).toHaveBeenCalledWith({
      where: {
        status: DraftStatus.SCHEDULED,
        scheduledAt: { lte: new Date("2026-04-21T10:00:00.000Z") }
      },
      select: { id: true, userId: true }
    });
    expect(enqueuePublishJobMock).toHaveBeenCalledWith({ userId: "user-1", draftId: "draft-1" });
  });
});

