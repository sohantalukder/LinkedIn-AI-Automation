import { env } from "../config/env.js";
import crypto from "node:crypto";

export async function generateImageUrlWithPollinations(prompt: string) {
  const base = env.POLLINATIONS_BASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({
    model: env.POLLINATIONS_IMAGE_MODEL,
    width: String(env.STABLE_DIFFUSION_WIDTH),
    height: String(env.STABLE_DIFFUSION_HEIGHT),
    seed: String(crypto.randomInt(1, 2_147_483_647)),
    nologo: "true"
  });

  return `${base}/${encodeURIComponent(prompt)}?${params.toString()}`;
}
