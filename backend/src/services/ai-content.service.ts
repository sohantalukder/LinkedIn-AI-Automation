import { env } from "../config/env.js";
import type { GenerateFullInput } from "../validators/generation.validator.js";
import { generateLinkedInContentWithGemini } from "./gemini-content.service.js";
import { generateLinkedInContent } from "./openai-content.service.js";

export type AiContentInput = GenerateFullInput & {
  brandKnowledge?: string;
};

export function getActiveContentModelName() {
  return env.AI_TEXT_PROVIDER === "gemini" ? env.GEMINI_TEXT_MODEL : env.OPENAI_CONTENT_MODEL;
}

export async function generateAiContent(input: AiContentInput) {
  if (env.AI_TEXT_PROVIDER === "gemini") {
    return generateLinkedInContentWithGemini(input);
  }
  return generateLinkedInContent(input);
}
