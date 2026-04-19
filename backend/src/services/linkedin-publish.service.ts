import { DraftStatus } from "@prisma/client";
import { prisma } from "../config/db.js";
import { decrypt } from "../utils/encrypt.js";
import { AppError } from "../utils/errors.js";

function buildCommentary(draft: {
  content: string | null;
  hashtags: string | null;
  cta: string | null;
  imageUrl: string | null;
}) {
  return [draft.content, draft.cta, draft.hashtags, draft.imageUrl].filter(Boolean).join("\n\n");
}

export async function publishDraftToLinkedIn(userId: string, draftId: string) {
  const draft = await prisma.draft.findFirst({ where: { id: draftId, userId } });
  if (!draft) throw new AppError("Draft not found", 404, "DRAFT_NOT_FOUND");
  const retryableFailed = draft.status === DraftStatus.FAILED && Boolean(draft.approvedAt);
  if (draft.status !== DraftStatus.APPROVED && draft.status !== DraftStatus.SCHEDULED && !retryableFailed) {
    throw new AppError("Only approved drafts can be published", 409, "APPROVAL_REQUIRED");
  }

  const account = await prisma.linkedInAccount.findUnique({ where: { userId } });
  if (!account) throw new AppError("LinkedIn is not connected", 409, "LINKEDIN_NOT_CONNECTED");

  const payload = {
    author: `urn:li:person:${account.linkedinMemberId}`,
    commentary: buildCommentary(draft),
    visibility: "PUBLIC",
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: []
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false
  };

  const response = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${decrypt(account.accessTokenEnc)}`,
      "Content-Type": "application/json",
      "LinkedIn-Version": "202405",
      "X-Restli-Protocol-Version": "2.0.0"
    },
    body: JSON.stringify(payload)
  });
  const bodyText = await response.text();
  const postUrn = response.headers.get("x-restli-id") ?? undefined;

  await prisma.publishLog.create({
    data: {
      draftId: draft.id,
      requestPayload: JSON.stringify(payload),
      responsePayload: bodyText,
      statusCode: response.status
    }
  });

  if (!response.ok) {
    await prisma.draft.update({
      where: { id: draft.id },
      data: { status: DraftStatus.FAILED, errorMessage: bodyText || "LinkedIn publish failed" }
    });
    throw new AppError("LinkedIn publish failed", 502, "LINKEDIN_PUBLISH_FAILED");
  }

  return prisma.draft.update({
    where: { id: draft.id },
    data: {
      status: DraftStatus.POSTED,
      postedAt: new Date(),
      linkedinPostUrn: postUrn,
      errorMessage: null
    }
  });
}
