import { enqueueDueScheduledDrafts } from "../services/schedule.service.js";
import { logger } from "../utils/logger.js";

const intervalMs = 60_000;

async function tick() {
  try {
    const result = await enqueueDueScheduledDrafts();
    if (result.enqueued > 0) logger.info("Scheduled drafts enqueued", result);
  } catch (error) {
    logger.error("Scheduled draft polling failed", error);
  }
}

logger.info("Scheduled post poller started");
void tick();
setInterval(() => void tick(), intervalMs);

