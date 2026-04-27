import { Router } from "express";
import * as controller from "../controllers/image.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const imageRoutes = Router();

imageRoutes.get("/proxy", asyncHandler(controller.proxy));
