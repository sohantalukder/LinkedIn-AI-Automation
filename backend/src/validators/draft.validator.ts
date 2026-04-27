import { z } from "zod";

export const draftIdParamsSchema = z.object({
  id: z.string().min(1)
});

export const draftVersionParamsSchema = z.object({
  id: z.string().min(1),
  versionId: z.string().min(1)
});

export const listDraftsQuerySchema = z.object({
  status: z.string().optional()
});

export const createDraftSchema = z.object({
  topic: z.string().min(3).max(300),
  audience: z.string().max(200).optional(),
  tone: z.string().max(120).optional(),
  goal: z.string().max(200).optional(),
  content: z.string().max(3000).optional(),
  hashtags: z.string().max(500).optional(),
  cta: z.string().max(500).optional(),
  imagePrompt: z.string().max(1000).optional(),
  imageUrl: z.string().url().optional()
});

export const updateDraftSchema = createDraftSchema.partial();

export type CreateDraftInput = z.infer<typeof createDraftSchema>;
export type UpdateDraftInput = z.infer<typeof updateDraftSchema>;
