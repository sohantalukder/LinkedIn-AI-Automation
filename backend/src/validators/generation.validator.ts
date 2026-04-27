import { z } from "zod";

export const uploadTrainingDataSchema = z.object({
  filename: z.string().min(1).max(240),
  mimeType: z.string().max(160).optional(),
  sizeBytes: z.number().int().min(0).max(1_500_000),
  contentText: z.string().max(120_000).default("")
});

export const generateFullSchema = z.object({
  topic: z.string().min(3).max(300),
  audience: z.string().max(200).optional(),
  tone: z.string().max(120).optional(),
  goal: z.string().max(200).optional(),
  length: z.enum(["short", "medium", "long"]).default("medium"),
  smartOptimization: z.boolean().default(true),
  trainingData: z
    .array(uploadTrainingDataSchema)
    .max(5)
    .refine((items) => items.reduce((sum, item) => sum + item.sizeBytes, 0) <= 1_500_000, "Training data must be 1.5MB or smaller per generation")
    .optional()
});

export const generateContentSchema = generateFullSchema;

export const generateImageSchema = z.object({
  imagePrompt: z.string().min(3).max(1000)
});

export type GenerateFullInput = z.infer<typeof generateFullSchema>;
export type GenerateContentInput = z.infer<typeof generateContentSchema>;
export type GenerateImageInput = z.infer<typeof generateImageSchema>;
export type UploadTrainingDataInput = z.infer<typeof uploadTrainingDataSchema>;
