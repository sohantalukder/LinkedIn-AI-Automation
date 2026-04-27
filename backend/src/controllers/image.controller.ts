import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";

function getAllowedImageHosts() {
  return new Set([new URL(env.POLLINATIONS_BASE_URL).hostname, new URL(env.S3_PUBLIC_BASE_URL).hostname]);
}

export async function proxy(req: Request, res: Response) {
  const rawUrl = req.query.url;
  if (typeof rawUrl !== "string" || !rawUrl.length) {
    throw new AppError("Image URL is required.", 400, "IMAGE_URL_REQUIRED");
  }

  let imageUrl: URL;
  try {
    imageUrl = new URL(rawUrl);
  } catch {
    throw new AppError("Image URL is invalid.", 400, "IMAGE_URL_INVALID");
  }

  if (imageUrl.protocol !== "https:" || !getAllowedImageHosts().has(imageUrl.hostname)) {
    throw new AppError("Image host is not allowed.", 400, "IMAGE_HOST_NOT_ALLOWED");
  }

  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new AppError(`Image provider returned ${response.status}.`, 502, "IMAGE_PROXY_FAILED");
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) {
    throw new AppError("Image provider returned a non-image response.", 502, "IMAGE_PROXY_NON_IMAGE");
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (!buffer.length) {
    throw new AppError("Image provider returned an empty image.", 502, "IMAGE_PROXY_EMPTY");
  }

  res.setHeader("Content-Type", contentType);
  res.setHeader("Cache-Control", response.headers.get("cache-control") ?? "public, max-age=3600");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  return res.send(buffer);
}
