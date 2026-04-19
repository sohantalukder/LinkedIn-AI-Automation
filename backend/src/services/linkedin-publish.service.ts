import { DraftStatus } from "@prisma/client";
import { prisma } from "../config/db.js";
import { decrypt } from "../utils/encrypt.js";
import { AppError } from "../utils/errors.js";

function buildCommentary(draft: {
  content: string | null;
  hashtags: string | null;
  cta: string | null;
}) {
  return [draft.content, draft.cta, draft.hashtags].filter(Boolean).join("\n\n");
}

async function uploadLinkedInImage(accessToken: string, ownerUrn: string, imageUrl: string) {
  const initResponse = await fetch("https://api.linkedin.com/rest/images?action=initializeUpload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "LinkedIn-Version": "202405",
      "X-Restli-Protocol-Version": "2.0.0"
    },
    body: JSON.stringify({
      initializeUploadRequest: {
        owner: ownerUrn
      }
    })
  });

  const initJson = (await initResponse.json()) as {
    value?: {
      uploadUrl?: string;
      image?: string;
    };
  };

  if (!initResponse.ok || !initJson.value?.uploadUrl || !initJson.value.image) {
    throw new AppError("LinkedIn image upload initialization failed", 502, "LINKEDIN_IMAGE_INIT_FAILED");
  }

  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new AppError("Generated image could not be downloaded", 502, "IMAGE_DOWNLOAD_FAILED");
  }

  const uploadResponse = await fetch(initJson.value.uploadUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": imageResponse.headers.get("content-type") ?? "image/png"
    },
    body: Buffer.from(await imageResponse.arrayBuffer())
  });

  if (!uploadResponse.ok) {
    throw new AppError("LinkedIn image upload failed", 502, "LINKEDIN_IMAGE_UPLOAD_FAILED");
  }

  return initJson.value.image;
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
  const accessToken = decrypt(account.accessTokenEnc);
  const author = `urn:li:person:${account.linkedinMemberId}`;
  const imageUrn = draft.imageUrl ? await uploadLinkedInImage(accessToken, author, draft.imageUrl) : undefined;

  const payload = {
    author,
    commentary: buildCommentary(draft),
    visibility: "PUBLIC",
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: []
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
    ...(imageUrn ? { content: { media: { id: imageUrn } } } : {})
  };

  const response = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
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
