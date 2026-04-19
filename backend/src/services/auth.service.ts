import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import type { LoginInput, SignupInput } from "../validators/auth.validator.js";
import { AppError } from "../utils/errors.js";
import {
  hashToken,
  refreshTokenExpiresAt,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from "./token.service.js";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true
};

async function issueTokens(user: { id: string; email: string }) {
  const payload = { userId: user.id, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshTokenExpiresAt()
    }
  });
  return { accessToken, refreshToken };
}

export async function signup(input: SignupInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError("Email is already registered", 409, "EMAIL_EXISTS");

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: await bcrypt.hash(input.password, 12)
    },
    select: publicUserSelect
  });
  return { user, ...(await issueTokens(user)) };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    },
    ...(await issueTokens(user))
  };
}

export async function refresh(refreshToken: string | undefined) {
  if (!refreshToken) throw new AppError("Missing refresh token", 401, "UNAUTHORIZED");
  const payload = verifyRefreshToken(refreshToken);
  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!stored || stored.expiresAt <= new Date()) {
    throw new AppError("Invalid refresh token", 401, "UNAUTHORIZED");
  }
  await prisma.refreshToken.delete({ where: { tokenHash } });
  return issueTokens({ id: payload.userId, email: payload.email });
}

export async function logout(refreshToken: string | undefined) {
  if (!refreshToken) return;
  await prisma.refreshToken.deleteMany({ where: { tokenHash: hashToken(refreshToken) } });
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
  return user;
}

