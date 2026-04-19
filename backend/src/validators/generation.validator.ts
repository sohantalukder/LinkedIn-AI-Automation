import { z } from "zod";

export const generateFullSchema = z.object({
  topic: z.string().min(3).max(300),
  audience: z.string().max(200).optional(),
  tone: z.string().max(120).optional(),
  goal: z.string().max(200).optional(),
  length: z.enum(["short", "medium", "long"]).default("medium")
});

export type GenerateFullInput = z.infer<typeof generateFullSchema>;

