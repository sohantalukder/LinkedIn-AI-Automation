import { Redis } from "ioredis";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export const redisConnection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  ...(env.REDIS_PASSWORD ? { password: env.REDIS_PASSWORD } : {})
});

async function ensureNoEvictionPolicy() {
  if (!env.REDIS_ENFORCE_NOEVICTION) return;

  try {
    const config = await redisConnection.config("GET", "maxmemory-policy");
    const currentPolicy = Array.isArray(config) ? config[1] : undefined;

    if (currentPolicy === "noeviction") return;

    await redisConnection.config("SET", "maxmemory-policy", "noeviction");
    logger.info("Redis maxmemory-policy set to noeviction.");
  } catch (error) {
    const message = (error as { message?: string })?.message ?? "";
    if (
      message.includes("Unsupported CONFIG parameter") ||
      message.includes("unknown command") ||
      message.includes("NOPERM") ||
      message.includes("no permissions")
    ) {
      logger.warn("Redis provider blocks CONFIG SET. Set maxmemory-policy=noeviction in your Redis dashboard/settings.");
      return;
    }
    logger.warn("Could not enforce Redis noeviction policy automatically. Set maxmemory-policy=noeviction in Redis config.");
  }
}

redisConnection.on("ready", () => {
  void ensureNoEvictionPolicy();
});

redisConnection.on("error", (error) => {
  logger.warn(`Redis connection error: ${error.message}`);
});
