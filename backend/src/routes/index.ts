import { Router } from "express";
import { authRoutes } from "./auth.routes.js";
import { draftRoutes } from "./draft.routes.js";
import { generationRoutes } from "./generation.routes.js";
import { imageRoutes } from "./image.routes.js";
import { linkedinRoutes } from "./linkedin.routes.js";
import { publishRoutes } from "./publish.routes.js";
import { userRoutes } from "./user.routes.js";
import { webhookRoutes } from "./webhook.routes.js";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/users", userRoutes);
apiRoutes.use("/linkedin", linkedinRoutes);
apiRoutes.use("/generation", generationRoutes);
apiRoutes.use("/images", imageRoutes);
apiRoutes.use("/drafts", draftRoutes);
apiRoutes.use("/publish", publishRoutes);
apiRoutes.use("/webhooks", webhookRoutes);
