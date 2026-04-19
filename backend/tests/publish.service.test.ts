import { DraftStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    draft: {
      findFirst: vi.fn(),
      update: vi.fn()
    },
    linkedInAccount: {
      findUnique: vi.fn()
    },
    publishLog: {
      create: vi.fn()
    }
  }
}));

vi.mock("../src/config/db.js", () => ({ prisma: prismaMock }));
vi.mock("../src/utils/encrypt.js", () => ({ decrypt: () => "linkedin-token" }));

const publishService = await import("../src/services/linkedin-publish.service.js");

describe("linkedin publishing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: vi.fn().mockResolvedValue({
            value: {
              uploadUrl: "https://upload.linkedin.test/image",
              image: "urn:li:image:1"
            }
          })
        })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
          headers: { get: vi.fn().mockReturnValue("image/png") }
        })
        .mockResolvedValueOnce({ ok: true })
        .mockResolvedValueOnce({
          ok: true,
          status: 201,
          text: vi.fn().mockResolvedValue("{}"),
          headers: { get: vi.fn().mockReturnValue("urn:li:share:1") }
        })
    );
  });

  it("rejects drafts without approval", async () => {
    prismaMock.draft.findFirst.mockResolvedValue({
      id: "draft-1",
      userId: "user-1",
      status: DraftStatus.PENDING_APPROVAL
    });

    await expect(publishService.publishDraftToLinkedIn("user-1", "draft-1")).rejects.toThrow(
      "Only approved drafts can be published"
    );
  });

  it("publishes approved drafts and records a log", async () => {
    prismaMock.draft.findFirst.mockResolvedValue({
      id: "draft-1",
      userId: "user-1",
      status: DraftStatus.APPROVED,
      content: "Post",
      cta: "Reply",
      hashtags: "#AI",
      imageUrl: "https://cdn.example.com/image.png"
    });
    prismaMock.linkedInAccount.findUnique.mockResolvedValue({
      userId: "user-1",
      linkedinMemberId: "member-1",
      accessTokenEnc: "encrypted"
    });
    prismaMock.publishLog.create.mockResolvedValue({});
    prismaMock.draft.update.mockResolvedValue({ id: "draft-1", status: DraftStatus.POSTED });

    const result = await publishService.publishDraftToLinkedIn("user-1", "draft-1");

    expect(result.status).toBe(DraftStatus.POSTED);
    expect(prismaMock.publishLog.create).toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledTimes(4);
  });
});
