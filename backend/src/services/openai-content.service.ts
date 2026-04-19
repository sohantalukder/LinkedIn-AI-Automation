import OpenAI from "openai";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { rethrowOpenAiAuthFailure } from "../utils/openai-errors.js";
import type { GenerateFullInput } from "../validators/generation.validator.js";

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

export type GeneratedContent = {
  content: string;
  hashtags: string;
  cta: string;
  imagePrompt: string;
};

export async function generateLinkedInContent(input: GenerateFullInput): Promise<GeneratedContent> {
  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: env.OPENAI_CONTENT_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You write professional LinkedIn posts. Return strict JSON with content, hashtags, cta, and imagePrompt. Do not invent fake claims."
        },
        {
          role: "user",
          content: JSON.stringify(input)
        }
      ]
    });
  } catch (e) {
    rethrowOpenAiAuthFailure(e);
  }

  const raw = completion.choices[0]?.message.content;
  if (!raw) throw new AppError("OpenAI returned no content", 502, "OPENAI_EMPTY_RESPONSE");

  const parsed = JSON.parse(raw) as Partial<GeneratedContent>;
  if (!parsed.content || !parsed.hashtags || !parsed.cta || !parsed.imagePrompt) {
    throw new AppError("OpenAI response is missing required fields", 502, "OPENAI_INVALID_RESPONSE");
  }

  return {
    content: parsed.content,
    hashtags: parsed.hashtags,
    cta: parsed.cta,
    imagePrompt: parsed.imagePrompt
  };
}

