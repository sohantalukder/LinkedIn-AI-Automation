import "dotenv/config";
import { z } from "zod";

/** Accepts `redis://host:port` or bare `host:port` (common when copying from Redis Cloud). */
function normalizeRedisUrl(raw: string): string {
  const s = raw.trim();
  if (s.startsWith("redis://") || s.startsWith("rediss://")) return s;
  return `redis://${s}`;
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  API_BASE_URL: z.string().url().default("http://localhost:4000"),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1).transform(normalizeRedisUrl),
  /** Use when the password is not embedded in REDIS_URL (e.g. Redis Cloud default user password). */
  REDIS_PASSWORD: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  COOKIE_SECRET: z.string().min(8),
  ENCRYPTION_KEY: z.string().min(32),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_CONTENT_MODEL: z.string().default("gpt-5.4"),
  OPENAI_IMAGE_MODEL: z.string().default("gpt-image-1"),
  LINKEDIN_CLIENT_ID: z.string().min(1),
  LINKEDIN_CLIENT_SECRET: z.string().min(1),
  LINKEDIN_REDIRECT_URI: z.string().url(),
  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_PUBLIC_BASE_URL: z.string().url()
});

export const env = envSchema.parse(process.env);

