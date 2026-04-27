import { app } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";

app.listen(env.PORT, () => {
  logger.info(`API listening on ${env.API_BASE_URL}`);
  logger.info(`AI image provider: ${env.AI_IMAGE_PROVIDER}`);
});
