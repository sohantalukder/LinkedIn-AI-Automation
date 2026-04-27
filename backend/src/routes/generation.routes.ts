import { Router } from "express";
import * as controller from "../controllers/generation.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  generateContentSchema,
  generateFullSchema,
  generateImageSchema,
  uploadTrainingDataSchema
} from "../validators/generation.validator.js";

export const generationRoutes = Router();

generationRoutes.use(requireAuth);
generationRoutes.get("/usage", asyncHandler(controller.usage));
generationRoutes.get("/training-data", asyncHandler(controller.trainingData));
generationRoutes.post("/training-data", validate(uploadTrainingDataSchema), asyncHandler(controller.uploadTrainingData));
generationRoutes.delete("/training-data/:id", asyncHandler(controller.removeTrainingData));
generationRoutes.post("/content", validate(generateContentSchema), asyncHandler(controller.generateContent));
generationRoutes.post("/image", validate(generateImageSchema), asyncHandler(controller.generateImage));
generationRoutes.post("/full", validate(generateFullSchema), asyncHandler(controller.generateFull));
