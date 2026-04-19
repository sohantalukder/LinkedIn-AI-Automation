import { Redis } from "ioredis";
import { env } from "./env.js";

export const redisConnection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  ...(env.REDIS_PASSWORD ? { password: env.REDIS_PASSWORD } : {})
});
