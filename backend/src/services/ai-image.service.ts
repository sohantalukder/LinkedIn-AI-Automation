import { env } from "../config/env.js";
import { generateImageUrl } from "./openai-image.service.js";
import { generateImageUrlWithPollinations } from "./pollinations-image.service.js";
import { generateImageUrlWithStableDiffusion } from "./stable-diffusion-image.service.js";

export function getActiveImageModelName() {
  if (env.AI_IMAGE_PROVIDER === "none") return null;
  if (env.AI_IMAGE_PROVIDER === "openai") return env.OPENAI_IMAGE_MODEL;
  if (env.AI_IMAGE_PROVIDER === "stable_diffusion") return env.STABLE_DIFFUSION_MODEL || "stable-diffusion-local";
  return env.POLLINATIONS_IMAGE_MODEL;
}

export async function generateAiImageUrl(prompt: string) {
  if (env.AI_IMAGE_PROVIDER === "none") return null;
  if (env.AI_IMAGE_PROVIDER === "openai") return generateImageUrl(prompt);
  if (env.AI_IMAGE_PROVIDER === "stable_diffusion") {
    try {
      return await generateImageUrlWithStableDiffusion(prompt);
    } catch {
      // Keep local-first setup resilient by falling back to a free public endpoint.
      return generateImageUrlWithPollinations(prompt);
    }
  }
  return generateImageUrlWithPollinations(prompt);
}
