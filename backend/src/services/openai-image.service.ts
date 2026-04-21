import OpenAI from "openai";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { rethrowOpenAiKnownFailure } from "../utils/openai-errors.js";
import { uploadGeneratedImage } from "./storage.service.js";

function getOpenAiClient() {
  if (!env.OPENAI_API_KEY) {
    throw new AppError("OPENAI_API_KEY is missing. Set it or switch AI_IMAGE_PROVIDER.", 500, "OPENAI_MISSING_API_KEY");
  }
  return new OpenAI({ apiKey: env.OPENAI_API_KEY });
}

export async function generateImageUrl(prompt: string) {
  let response;
  try {
    response = await getOpenAiClient().images.generate({
      model: env.OPENAI_IMAGE_MODEL,
      prompt,
      size: "1024x1024"
    });
  } catch (e) {
    rethrowOpenAiKnownFailure(e);
  }

  const image = response.data?.[0];
  const b64 = image?.b64_json;
  if (b64) return uploadGeneratedImage(Buffer.from(b64, "base64"));

  const imageUrl = image?.url;
  if (!imageUrl) throw new AppError("OpenAI returned no image", 502, "OPENAI_IMAGE_EMPTY");

  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new AppError("Failed to download generated image", 502, "OPENAI_IMAGE_DOWNLOAD_FAILED");
  }

  const buffer = Buffer.from(await imageResponse.arrayBuffer());
  const contentType = imageResponse.headers.get("content-type") ?? "image/png";
  return uploadGeneratedImage(buffer, contentType);
}
