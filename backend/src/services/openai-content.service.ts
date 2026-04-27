import OpenAI from "openai";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { rethrowOpenAiKnownFailure } from "../utils/openai-errors.js";
import type { AiContentInput } from "./ai-content.service.js";

function getOpenAiClient() {
  if (!env.OPENAI_API_KEY) {
    throw new AppError("OPENAI_API_KEY is missing. Set it or switch AI_TEXT_PROVIDER=gemini.", 500, "OPENAI_MISSING_API_KEY");
  }
  return new OpenAI({ apiKey: env.OPENAI_API_KEY });
}

export type GeneratedContent = {
  content: string;
  hashtags: string;
  cta: string;
  imagePrompt: string;
};

export async function generateLinkedInContent(input: AiContentInput): Promise<GeneratedContent> {
  let completion;
  try {
    completion = await getOpenAiClient().chat.completions.create({
      model: env.OPENAI_CONTENT_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You write professional LinkedIn posts. Return strict JSON with content, hashtags, cta, and imagePrompt. Use supplied brand knowledge when relevant, but do not invent fake claims. If smartOptimization is true, improve the hook, CTA, hashtags, and use at most 2 tasteful emojis only when they fit the tone. If smartOptimization is false, avoid emojis and keep hashtags minimal."
        },
        {
          role: "user",
          content: JSON.stringify(input)
        }
      ]
    });
  } catch (e) {
    rethrowOpenAiKnownFailure(e);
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
