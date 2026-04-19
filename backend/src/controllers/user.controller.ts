import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function getMe(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: { id: true, name: true, email: true, createdAt: true, updatedAt: true }
  });
  return sendSuccess(res, user);
}

export async function updateMe(req: Request, res: Response) {
  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: { name: req.body.name },
    select: { id: true, name: true, email: true, createdAt: true, updatedAt: true }
  });
  return sendSuccess(res, user);
}

