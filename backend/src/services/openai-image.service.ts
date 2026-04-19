import OpenAI from "openai";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { rethrowOpenAiAuthFailure } from "../utils/openai-errors.js";
import { uploadGeneratedImage } from "./storage.service.js";

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

export async function generateImageUrl(prompt: string) {
  let response;
  try {
    response = await openai.images.generate({
      model: env.OPENAI_IMAGE_MODEL,
      prompt,
      size: "1024x1024",
      response_format: "b64_json"
    });
  } catch (e) {
    rethrowOpenAiAuthFailure(e);
  }
  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new AppError("OpenAI returned no image", 502, "OPENAI_IMAGE_EMPTY");
  return uploadGeneratedImage(Buffer.from(b64, "base64"));
}
