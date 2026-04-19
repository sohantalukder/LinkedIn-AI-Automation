import { Router } from "express";
import * as controller from "../controllers/linkedin.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const linkedinRoutes = Router();

linkedinRoutes.get("/connect", requireAuth, asyncHandler(controller.connect));
linkedinRoutes.get("/callback", asyncHandler(controller.callback));
linkedinRoutes.get("/status", requireAuth, asyncHandler(controller.status));
linkedinRoutes.delete("/disconnect", requireAuth, asyncHandler(controller.disconnect));

