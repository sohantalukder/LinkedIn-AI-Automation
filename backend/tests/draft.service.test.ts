import { DraftStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    draft: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn()
    }
  }
}));

vi.mock("../src/config/db.js", () => ({ prisma: prismaMock }));

const draftService = await import("../src/services/draft.service.js");

describe("draft approval rules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("approves generated drafts with content", async () => {
    prismaMock.draft.findFirst.mockResolvedValue({
      id: "draft-1",
      userId: "user-1",
      status: DraftStatus.PENDING_APPROVAL,
      content: "Ready post"
    });
    prismaMock.draft.update.mockResolvedValue({ id: "draft-1", status: DraftStatus.APPROVED });

    const result = await draftService.approveDraft("user-1", "draft-1");

    expect(result.status).toBe(DraftStatus.APPROVED);
    expect(prismaMock.draft.update).toHaveBeenCalledWith({
      where: { id: "draft-1" },
      data: { status: DraftStatus.APPROVED, approvedAt: expect.any(Date), errorMessage: null }
    });
  });

  it("rejects publish-locked draft edits", async () => {
    prismaMock.draft.findFirst.mockResolvedValue({
      id: "draft-1",
      userId: "user-1",
      status: DraftStatus.POSTED
    });

    await expect(draftService.updateDraft("user-1", "draft-1", { topic: "New" })).rejects.toThrow(
      "Posted or scheduled drafts cannot be edited"
    );
  });

  it("only schedules approved drafts in the future", async () => {
    prismaMock.draft.findFirst.mockResolvedValue({
      id: "draft-1",
      userId: "user-1",
      status: DraftStatus.APPROVED
    });
    prismaMock.draft.update.mockResolvedValue({ id: "draft-1", status: DraftStatus.SCHEDULED });

    const result = await draftService.scheduleDraft("user-1", "draft-1", new Date(Date.now() + 60_000));

    expect(result.status).toBe(DraftStatus.SCHEDULED);
  });
});

