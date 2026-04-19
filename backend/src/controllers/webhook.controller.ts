import type { Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse.js";

export async function receive(req: Request, res: Response) {
  return sendSuccess(res, { received: true, body: req.body });
}

