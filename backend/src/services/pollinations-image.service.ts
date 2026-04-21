import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { uploadGeneratedImage } from "./storage.service.js";

export async function generateImageUrlWithPollinations(prompt: string) {
  const base = env.POLLINATIONS_BASE_URL.replace(/\/$/, "");
  const url = `${base}/${encodeURIComponent(prompt)}?model=${encodeURIComponent(env.POLLINATIONS_IMAGE_MODEL)}&width=${env.STABLE_DIFFUSION_WIDTH}&height=${env.STABLE_DIFFUSION_HEIGHT}&nologo=true`;

  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.text();
    throw new AppError(`Pollinations image request failed (${response.status}): ${body.slice(0, 240)}`, 502, "POLLINATIONS_REQUEST_FAILED");
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const contentType = response.headers.get("content-type") ?? "image/jpeg";
  return uploadGeneratedImage(buffer, contentType);
}

