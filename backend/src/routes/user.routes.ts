import { Router } from "express";
import * as controller from "../controllers/user.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { updateUserSchema } from "../validators/user.validator.js";

export const userRoutes = Router();

userRoutes.use(requireAuth);
userRoutes.get("/me", asyncHandler(controller.getMe));
userRoutes.patch("/me", validate(updateUserSchema), asyncHandler(controller.updateMe));
