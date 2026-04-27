import { config } from "dotenv";
import { z } from "zod";

config({ override: !["production", "test"].includes(process.env.NODE_ENV ?? "development") });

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
  BULLMQ_SKIP_VERSION_CHECK: z
    .enum(["true", "false"])
    .default("true")
    .transform((value) => value === "true"),
  REDIS_ENFORCE_NOEVICTION: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  COOKIE_SECRET: z.string().min(8),
  ENCRYPTION_KEY: z.string().min(32),
  AI_TEXT_PROVIDER: z.enum(["gemini", "openai"]).default("gemini"),
  AI_IMAGE_PROVIDER: z.enum(["none", "pollinations", "stable_diffusion", "openai"]).default("pollinations"),
  OPENAI_API_KEY: z.string().min(1).optional(),
  OPENAI_CONTENT_MODEL: z.string().default("gpt-5.4"),
  OPENAI_IMAGE_MODEL: z.string().default("gpt-image-1"),
  GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_TEXT_MODEL: z.string().default("gemini-2.5-flash"),
  STABLE_DIFFUSION_API_URL: z.string().url().default("http://127.0.0.1:7860/sdapi/v1/txt2img"),
  STABLE_DIFFUSION_MODEL: z.string().optional(),
  STABLE_DIFFUSION_STEPS: z.coerce.number().int().min(1).max(100).default(28),
  STABLE_DIFFUSION_CFG_SCALE: z.coerce.number().min(1).max(30).default(7),
  STABLE_DIFFUSION_WIDTH: z.coerce.number().int().min(256).max(1536).default(1024),
  STABLE_DIFFUSION_HEIGHT: z.coerce.number().int().min(256).max(1536).default(1024),
  STABLE_DIFFUSION_SAMPLER: z.string().default("DPM++ 2M Karras"),
  POLLINATIONS_BASE_URL: z.string().url().default("https://image.pollinations.ai/prompt"),
  POLLINATIONS_IMAGE_MODEL: z.string().default("flux"),
  LINKEDIN_CLIENT_ID: z.string().min(1),
  LINKEDIN_CLIENT_SECRET: z.string().min(1),
  LINKEDIN_REDIRECT_URI: z.string().url(),
  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_PUBLIC_BASE_URL: z.string().url()
}).superRefine((value, ctx) => {
  if (value.AI_TEXT_PROVIDER === "openai" && !value.OPENAI_API_KEY) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["OPENAI_API_KEY"],
      message: "OPENAI_API_KEY is required when AI_TEXT_PROVIDER=openai."
    });
  }

  if (value.AI_TEXT_PROVIDER === "gemini" && !value.GEMINI_API_KEY) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["GEMINI_API_KEY"],
      message: "GEMINI_API_KEY is required when AI_TEXT_PROVIDER=gemini."
    });
  }

  if (value.AI_IMAGE_PROVIDER === "openai" && !value.OPENAI_API_KEY) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["OPENAI_API_KEY"],
      message: "OPENAI_API_KEY is required when AI_IMAGE_PROVIDER=openai."
    });
  }
});

export const env = envSchema.parse(process.env);
