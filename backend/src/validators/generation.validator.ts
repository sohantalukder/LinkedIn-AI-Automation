import { z } from "zod";

export const generateFullSchema = z.object({
  topic: z.string().min(3).max(300),
  audience: z.string().max(200).optional(),
  tone: z.string().max(120).optional(),
  goal: z.string().max(200).optional(),
  length: z.enum(["short", "medium", "long"]).default("medium")
});

export const generateContentSchema = generateFullSchema;

export const generateImageSchema = z.object({
  imagePrompt: z.string().min(3).max(1000)
});

export type GenerateFullInput = z.infer<typeof generateFullSchema>;
export type GenerateContentInput = z.infer<typeof generateContentSchema>;
export type GenerateImageInput = z.infer<typeof generateImageSchema>;
