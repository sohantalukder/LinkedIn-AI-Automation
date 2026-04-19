import { Router } from "express";
import * as controller from "../controllers/webhook.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const webhookRoutes = Router();

webhookRoutes.post("/", asyncHandler(controller.receive));

