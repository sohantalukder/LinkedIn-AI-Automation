import { Router } from "express";
import { z } from "zod";
import * as controller from "../controllers/user.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const userRoutes = Router();

userRoutes.use(requireAuth);
userRoutes.get("/me", asyncHandler(controller.getMe));
userRoutes.patch("/me", validate(z.object({ name: z.string().min(1).max(120) })), asyncHandler(controller.updateMe));

