import { Queue } from "bullmq";
import { env } from "../config/env.js";
import { redisConnection } from "../config/redis.js";

export const POST_PUBLISH_QUEUE = "post-publish";

export type PublishJobData = {
  userId: string;
  draftId: string;
};

export const postPublishQueue = new Queue<PublishJobData>(POST_PUBLISH_QUEUE, {
  connection: redisConnection,
  skipVersionCheck: env.BULLMQ_SKIP_VERSION_CHECK,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: true,
    removeOnFail: 100
  }
});

export async function enqueuePublishJob(data: PublishJobData, delay = 0) {
  return postPublishQueue.add(`publish-${data.draftId}`, data, {
    jobId: `publish-${data.draftId}`,
    delay
  });
}
