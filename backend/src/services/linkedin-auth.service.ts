import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";
import { encrypt } from "../utils/encrypt.js";
import { AppError } from "../utils/errors.js";

type LinkedInTokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
};

type LinkedInMeResponse = {
  sub?: string;
  id?: string;
};

export function createLinkedInAuthUrl(userId: string) {
  const state = jwt.sign({ userId }, env.JWT_ACCESS_SECRET, { expiresIn: "10m" });
  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.LINKEDIN_CLIENT_ID,
    redirect_uri: env.LINKEDIN_REDIRECT_URI,
    scope: "openid profile w_member_social",
    state
  });
  return { url: `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`, state };
}

export async function handleLinkedInCallback(code: string, state: string) {
  const payload = jwt.verify(state, env.JWT_ACCESS_SECRET) as { userId: string };
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: env.LINKEDIN_REDIRECT_URI,
    client_id: env.LINKEDIN_CLIENT_ID,
    client_secret: env.LINKEDIN_CLIENT_SECRET
  });

  const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  const tokenJson = (await tokenRes.json()) as LinkedInTokenResponse;
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new AppError("LinkedIn token exchange failed", 502, "LINKEDIN_TOKEN_FAILED");
  }

  const meRes = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` }
  });
  const meJson = (await meRes.json()) as LinkedInMeResponse;
  const memberId = meJson.sub ?? meJson.id;
  if (!meRes.ok || !memberId) {
    throw new AppError("LinkedIn profile lookup failed", 502, "LINKEDIN_PROFILE_FAILED");
  }

  const tokenExpiresAt = tokenJson.expires_in
    ? new Date(Date.now() + tokenJson.expires_in * 1000)
    : undefined;

  return prisma.linkedInAccount.upsert({
    where: { userId: payload.userId },
    update: {
      linkedinMemberId: memberId,
      accessTokenEnc: encrypt(tokenJson.access_token),
      refreshTokenEnc: tokenJson.refresh_token ? encrypt(tokenJson.refresh_token) : undefined,
      tokenExpiresAt
    },
    create: {
      userId: payload.userId,
      linkedinMemberId: memberId,
      accessTokenEnc: encrypt(tokenJson.access_token),
      refreshTokenEnc: tokenJson.refresh_token ? encrypt(tokenJson.refresh_token) : undefined,
      tokenExpiresAt
    }
  });
}

export async function getLinkedInStatus(userId: string) {
  const account = await prisma.linkedInAccount.findUnique({ where: { userId } });
  return {
    connected: Boolean(account),
    linkedinMemberId: account?.linkedinMemberId,
    tokenExpiresAt: account?.tokenExpiresAt
  };
}

export async function disconnectLinkedIn(userId: string) {
  await prisma.linkedInAccount.deleteMany({ where: { userId } });
  return { disconnected: true };
}

