import { enqueueDueScheduledDrafts } from "../services/schedule.service.js";
import { logger } from "../utils/logger.js";

async function run() {
  const result = await enqueueDueScheduledDrafts();
  logger.info("Scheduled drafts processed", result);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run()
    .catch((error) => {
      logger.error("Failed to process scheduled posts", error);
      process.exitCode = 1;
    })
    .finally(() => {
      setTimeout(() => process.exit(), 250);
    });
}

