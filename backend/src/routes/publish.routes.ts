import { Router } from "express";
import * as controller from "../controllers/publish.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { draftIdParamsSchema } from "../validators/draft.validator.js";
import { scheduleDraftSchema } from "../validators/publish.validator.js";

export const publishRoutes = Router();

publishRoutes.use(requireAuth);
publishRoutes.post("/:id/now", validate(draftIdParamsSchema, "params"), asyncHandler(controller.publishNow));
publishRoutes.post(
  "/:id/schedule",
  validate(draftIdParamsSchema, "params"),
  validate(scheduleDraftSchema),
  asyncHandler(controller.schedule)
);
publishRoutes.post("/:id/retry", validate(draftIdParamsSchema, "params"), asyncHandler(controller.retry));
publishRoutes.get("/history", asyncHandler(controller.history));

