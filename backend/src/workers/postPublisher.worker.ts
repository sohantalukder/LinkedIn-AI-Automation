import { Worker } from "bullmq";
import { env } from "../config/env.js";
import { redisConnection } from "../config/redis.js";
import { publishDraftToLinkedIn } from "../services/linkedin-publish.service.js";
import { POST_PUBLISH_QUEUE, type PublishJobData } from "../services/queue.service.js";
import { logger } from "../utils/logger.js";

export const postPublisherWorker = new Worker<PublishJobData>(
  POST_PUBLISH_QUEUE,
  async (job) => publishDraftToLinkedIn(job.data.userId, job.data.draftId),
  { connection: redisConnection, skipVersionCheck: env.BULLMQ_SKIP_VERSION_CHECK }
);

postPublisherWorker.on("completed", (job) => {
  logger.info(`Published scheduled draft ${job.data.draftId}`);
});

postPublisherWorker.on("failed", (job, error) => {
  logger.error(`Failed scheduled draft ${job?.data.draftId}`, error);
});
