import { DraftStatus } from "@prisma/client";
import { prisma } from "../config/db.js";
import type { GenerateFullInput } from "../validators/generation.validator.js";
import { AppError } from "../utils/errors.js";
import { generateAiContent, getActiveContentModelName } from "./ai-content.service.js";
import { generateAiImageUrl, getActiveImageModelName } from "./ai-image.service.js";
import { createDraftVersion, getDraftForUser } from "./draft.service.js";
import { logger } from "../utils/logger.js";
import { assertDailyGenerationAvailable } from "./generation-usage.service.js";
import { buildTrainingContext, buildTrainingContextFromInputs, createTrainingData } from "./training-data.service.js";

function normalizeTextField(value: unknown, fieldName: string) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) throw new AppError(`Generated ${fieldName} is empty`, 502, "AI_INVALID_RESPONSE");
    return trimmed;
  }
  if (Array.isArray(value)) {
    const merged = value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean)
      .join(" ");
    if (merged) return merged;
  }
  throw new AppError(`Generated ${fieldName} has invalid type`, 502, "AI_INVALID_RESPONSE");
}

function normalizeHashtags(value: unknown) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean)
      .map((tag) => (tag.startsWith("#") ? tag : `#${tag.replace(/\s+/g, "")}`))
      .join(" ");
  }
  return "";
}

export async function generateFullDraft(userId: string, input: GenerateFullInput) {
  await assertDailyGenerationAvailable(userId);
  const pendingTrainingData = input.trainingData ?? [];
  const baseInput = {
    topic: input.topic,
    audience: input.audience,
    tone: input.tone,
    goal: input.goal,
    length: input.length,
    smartOptimization: input.smartOptimization
  };
  const savedBrandKnowledge = await buildTrainingContext(userId);
  const pendingBrandKnowledge = buildTrainingContextFromInputs(pendingTrainingData);
  const brandKnowledge = [pendingBrandKnowledge, savedBrandKnowledge].filter(Boolean).join("\n\n");
  const generationInput = brandKnowledge ? { ...baseInput, brandKnowledge } : baseInput;
  const generated = await generateAiContent(generationInput);
  const content = normalizeTextField((generated as { content: unknown }).content, "content");
  const hashtags = normalizeHashtags((generated as { hashtags: unknown }).hashtags);
  const cta = normalizeTextField((generated as { cta: unknown }).cta, "cta");
  const imagePrompt = normalizeTextField((generated as { imagePrompt: unknown }).imagePrompt, "imagePrompt");
  let imageUrl: string | null = null;
  let imageErrorMessage: string | null = null;

  try {
    imageUrl = await generateAiImageUrl(imagePrompt);
  } catch (error) {
    imageErrorMessage = error instanceof Error ? error.message : "Image generation failed";
    logger.warn("Image generation failed during full draft creation. Continuing with text-only draft.", {
      userId,
      topic: input.topic,
      error: imageErrorMessage
    });
  }

  const draft = await prisma.draft.create({
    data: {
      userId,
      topic: input.topic,
      audience: input.audience,
      tone: input.tone,
      goal: input.goal,
      content,
      hashtags,
      cta,
      imagePrompt,
      imageUrl,
      status: DraftStatus.PENDING_APPROVAL,
      generationLogs: {
        create: {
          contentModel: getActiveContentModelName(),
          imageModel: getActiveImageModelName(),
          requestSummary: JSON.stringify({
            topic: input.topic,
            audience: input.audience,
            tone: input.tone,
            goal: input.goal,
            length: input.length,
            smartOptimization: input.smartOptimization,
            trainingDataApplied: Boolean(brandKnowledge),
            pendingTrainingDataCount: pendingTrainingData.length
          }),
          resultSummary: JSON.stringify({
            contentLength: content.length,
            imageUrl,
            imageGenerationSkipped: imageUrl === null,
            imageError: imageErrorMessage
          })
        }
      }
    }
  });

  await Promise.all(pendingTrainingData.map((item) => createTrainingData(userId, item)));

  return draft;
}

export async function generateContentOnly(input: GenerateFullInput) {
  const generated = await generateAiContent(input);
  return {
    content: normalizeTextField((generated as { content: unknown }).content, "content"),
    hashtags: normalizeHashtags((generated as { hashtags: unknown }).hashtags),
    cta: normalizeTextField((generated as { cta: unknown }).cta, "cta"),
    imagePrompt: normalizeTextField((generated as { imagePrompt: unknown }).imagePrompt, "imagePrompt")
  };
}

export async function generateImageOnly(imagePrompt: string) {
  return { imageUrl: await generateAiImageUrl(imagePrompt) };
}

export async function regenerateDraftContent(userId: string, draftId: string) {
  const draft = await getDraftForUser(userId, draftId);
  await createDraftVersion(draft, "Before content regeneration");
  const brandKnowledge = await buildTrainingContext(userId);
  const generatedRaw = await generateAiContent({
    topic: draft.topic,
    audience: draft.audience ?? undefined,
    tone: draft.tone ?? undefined,
    goal: draft.goal ?? undefined,
    length: "medium",
    smartOptimization: true,
    brandKnowledge: brandKnowledge || undefined
  });
  const generated = {
    content: normalizeTextField((generatedRaw as { content: unknown }).content, "content"),
    hashtags: normalizeHashtags((generatedRaw as { hashtags: unknown }).hashtags),
    cta: normalizeTextField((generatedRaw as { cta: unknown }).cta, "cta"),
    imagePrompt: normalizeTextField((generatedRaw as { imagePrompt: unknown }).imagePrompt, "imagePrompt")
  };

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
          contentModel: getActiveContentModelName(),
          requestSummary: JSON.stringify({ draftId }),
          resultSummary: JSON.stringify({ contentLength: generated.content.length })
        }
      }
    }
  });
}

export async function regenerateDraftImage(userId: string, draftId: string) {
  const draft = await getDraftForUser(userId, draftId);
  await createDraftVersion(draft, "Before image regeneration");
  const imagePrompt = draft.imagePrompt ?? draft.topic;
  const imageUrl = await generateAiImageUrl(imagePrompt);
  if (!imageUrl) {
    throw new AppError(
      "Image provider is disabled. Set AI_IMAGE_PROVIDER to pollinations, stable_diffusion, or openai.",
      400,
      "IMAGE_PROVIDER_DISABLED"
    );
  }

  return prisma.draft.update({
    where: { id: draft.id },
    data: {
      imageUrl,
      status: DraftStatus.PENDING_APPROVAL,
      approvedAt: null,
      generationLogs: {
        create: {
          imageModel: getActiveImageModelName(),
          requestSummary: JSON.stringify({ imagePrompt }),
          resultSummary: JSON.stringify({ imageUrl })
        }
      }
    }
  });
}
