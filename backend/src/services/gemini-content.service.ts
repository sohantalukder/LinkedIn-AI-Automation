import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import type { GenerateFullInput } from "../validators/generation.validator.js";
import type { GeneratedContent } from "./openai-content.service.js";

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

function buildPrompt(input: GenerateFullInput) {
  return `You are writing a professional LinkedIn post.

Topic: ${input.topic}
Audience: ${input.audience ?? "General professionals"}
Tone: ${input.tone ?? "Clear and practical"}
Goal: ${input.goal ?? "Drive meaningful engagement"}
Length: ${input.length}

Return strict JSON with these keys:
- content
- hashtags
- cta
- imagePrompt

Rules:
- Keep it natural and specific
- Do not use emojis unless asked
- Do not invent fake claims`;
}

export async function generateLinkedInContentWithGemini(input: GenerateFullInput): Promise<GeneratedContent> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_TEXT_MODEL)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY ?? "")}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: buildPrompt(input) }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new AppError(`Gemini request failed (${response.status}): ${body.slice(0, 300)}`, 502, "GEMINI_REQUEST_FAILED");
  }

  const data = (await response.json()) as GeminiResponse;
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new AppError("Gemini returned no content", 502, "GEMINI_EMPTY_RESPONSE");

  let parsed: Partial<GeneratedContent>;
  try {
    parsed = JSON.parse(raw) as Partial<GeneratedContent>;
  } catch {
    throw new AppError("Gemini returned invalid JSON", 502, "GEMINI_INVALID_JSON");
  }

  if (!parsed.content || !parsed.hashtags || !parsed.cta || !parsed.imagePrompt) {
    throw new AppError("Gemini response is missing required fields", 502, "GEMINI_INVALID_RESPONSE");
  }

  return {
    content: parsed.content,
    hashtags: parsed.hashtags,
    cta: parsed.cta,
    imagePrompt: parsed.imagePrompt
  };
}

