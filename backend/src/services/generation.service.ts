import { DraftStatus } from "@prisma/client";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";
import type { GenerateFullInput } from "../validators/generation.validator.js";
import { generateImageUrl } from "./openai-image.service.js";
import { generateLinkedInContent } from "./openai-content.service.js";
import { getDraftForUser } from "./draft.service.js";

export async function generateFullDraft(userId: string, input: GenerateFullInput) {
  const generated = await generateLinkedInContent(input);
  const imageUrl = await generateImageUrl(generated.imagePrompt);

  return prisma.draft.create({
    data: {
      userId,
      topic: input.topic,
      audience: input.audience,
      tone: input.tone,
      goal: input.goal,
      content: generated.content,
      hashtags: generated.hashtags,
      cta: generated.cta,
      imagePrompt: generated.imagePrompt,
      imageUrl,
      status: DraftStatus.PENDING_APPROVAL,
      generationLogs: {
        create: {
          contentModel: env.OPENAI_CONTENT_MODEL,
          imageModel: env.OPENAI_IMAGE_MODEL,
          requestSummary: JSON.stringify(input),
          resultSummary: JSON.stringify({
            contentLength: generated.content.length,
            imageUrl
          })
        }
      }
    }
  });
}

export async function generateContentOnly(input: GenerateFullInput) {
  return generateLinkedInContent(input);
}

export async function generateImageOnly(imagePrompt: string) {
  return { imageUrl: await generateImageUrl(imagePrompt) };
}

export async function regenerateDraftContent(userId: string, draftId: string) {
  const draft = await getDraftForUser(userId, draftId);
  const generated = await generateLinkedInContent({
    topic: draft.topic,
    audience: draft.audience ?? undefined,
    tone: draft.tone ?? undefined,
    goal: draft.goal ?? undefined,
    length: "medium"
  });

  return prisma.draft.update({
    where: { id: draft.id },
    data: {
      content: generated.content,
      hashtags: generated.hashtags,
      cta: generated.cta,
      imagePrompt: generated.imagePrompt,
      status: DraftStatus.PENDING_APPROVAL,
      approvedAt: null,
      generationLogs: {
        create: {
          contentModel: env.OPENAI_CONTENT_MODEL,
          requestSummary: JSON.stringify({ draftId }),
          resultSummary: JSON.stringify({ contentLength: generated.content.length })
        }
      }
    }
  });
}

export async function regenerateDraftImage(userId: string, draftId: string) {
  const draft = await getDraftForUser(userId, draftId);
  const imagePrompt = draft.imagePrompt ?? draft.topic;
  const imageUrl = await generateImageUrl(imagePrompt);

  return prisma.draft.update({
    where: { id: draft.id },
    data: {
      imageUrl,
      status: DraftStatus.PENDING_APPROVAL,
      approvedAt: null,
      generationLogs: {
        create: {
          imageModel: env.OPENAI_IMAGE_MODEL,
          requestSummary: JSON.stringify({ imagePrompt }),
          resultSummary: JSON.stringify({ imageUrl })
        }
      }
    }
  });
}
