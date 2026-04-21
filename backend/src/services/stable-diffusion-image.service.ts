import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { uploadGeneratedImage } from "./storage.service.js";

type StableDiffusionResponse = {
  images?: string[];
};

export async function generateImageUrlWithStableDiffusion(prompt: string) {
  const payload: Record<string, unknown> = {
    prompt,
    negative_prompt: "blurry, low quality, deformed, text, watermark",
    steps: env.STABLE_DIFFUSION_STEPS,
    cfg_scale: env.STABLE_DIFFUSION_CFG_SCALE,
    width: env.STABLE_DIFFUSION_WIDTH,
    height: env.STABLE_DIFFUSION_HEIGHT,
    sampler_name: env.STABLE_DIFFUSION_SAMPLER
  };

  if (env.STABLE_DIFFUSION_MODEL) {
    payload.override_settings = { sd_model_checkpoint: env.STABLE_DIFFUSION_MODEL };
  }

  const response = await fetch(env.STABLE_DIFFUSION_API_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const body = await response.text();
    throw new AppError(`Stable Diffusion request failed (${response.status}): ${body.slice(0, 240)}`, 502, "STABLE_DIFFUSION_REQUEST_FAILED");
  }

  const data = (await response.json()) as StableDiffusionResponse;
  const imageBase64 = data.images?.[0];
  if (!imageBase64) throw new AppError("Stable Diffusion returned no image", 502, "STABLE_DIFFUSION_EMPTY");

  const clean = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
  return uploadGeneratedImage(Buffer.from(clean, "base64"));
}

