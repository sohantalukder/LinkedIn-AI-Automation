import { Router } from "express";
import * as controller from "../controllers/draft.controller.js";
import * as generationController from "../controllers/generation.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createDraftSchema,
  draftIdParamsSchema,
  draftVersionParamsSchema,
  listDraftsQuerySchema,
  updateDraftSchema
} from "../validators/draft.validator.js";

export const draftRoutes = Router();

draftRoutes.use(requireAuth);
draftRoutes.post("/", validate(createDraftSchema), asyncHandler(controller.create));
draftRoutes.get("/", validate(listDraftsQuerySchema, "query"), asyncHandler(controller.list));
draftRoutes.get("/:id", validate(draftIdParamsSchema, "params"), asyncHandler(controller.get));
draftRoutes.patch("/:id", validate(draftIdParamsSchema, "params"), validate(updateDraftSchema), asyncHandler(controller.update));
draftRoutes.delete("/:id", validate(draftIdParamsSchema, "params"), asyncHandler(controller.remove));
draftRoutes.post("/:id/approve", validate(draftIdParamsSchema, "params"), asyncHandler(controller.approve));
draftRoutes.post("/:id/reject", validate(draftIdParamsSchema, "params"), asyncHandler(controller.reject));
draftRoutes.post("/:id/versions/:versionId/restore", validate(draftVersionParamsSchema, "params"), asyncHandler(controller.restoreVersion));
draftRoutes.post(
  "/:id/regenerate-content",
  validate(draftIdParamsSchema, "params"),
  asyncHandler(generationController.regenerateContent)
);
draftRoutes.post(
  "/:id/regenerate-image",
  validate(draftIdParamsSchema, "params"),
  asyncHandler(generationController.regenerateImage)
);
