import { DraftStatus } from "@prisma/client";
import { prisma } from "../config/db.js";
import { AppError } from "../utils/errors.js";

export const DAILY_GENERATION_LIMIT = 2;
export const WEEKLY_GENERATION_LIMIT = 100;

function startOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function startOfUtcWeek(date = new Date()) {
  const day = startOfUtcDay(date);
  const weekday = day.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;
  day.setUTCDate(day.getUTCDate() - daysSinceMonday);
  return day;
}

function scoreDraft(draft: { content: string | null; hashtags: string | null; cta: string | null; imagePrompt: string | null; imageUrl: string | null }) {
  let score = 55;
  if ((draft.content?.trim().length ?? 0) >= 450) score += 20;
  if (draft.hashtags?.trim()) score += 8;
  if (draft.cta?.trim()) score += 7;
  if (draft.imagePrompt?.trim()) score += 5;
  if (draft.imageUrl?.trim()) score += 5;
  return Math.min(score, 100);
}

export async function getGenerationUsage(userId: string) {
  const now = new Date();
  const dayStart = startOfUtcDay(now);
  const weekStart = startOfUtcWeek(now);

  const [dailyCount, weeklyCount, recentDrafts] = await Promise.all([
    prisma.draft.count({ where: { userId, createdAt: { gte: dayStart } } }),
    prisma.draft.count({ where: { userId, createdAt: { gte: weekStart } } }),
    prisma.draft.findMany({
      where: {
        userId,
        status: { in: [DraftStatus.GENERATED, DraftStatus.PENDING_APPROVAL, DraftStatus.APPROVED, DraftStatus.SCHEDULED, DraftStatus.POSTED] }
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { content: true, hashtags: true, cta: true, imagePrompt: true, imageUrl: true }
    })
  ]);

  const avgQualityScore = recentDrafts.length
    ? Math.round(recentDrafts.reduce((sum, draft) => sum + scoreDraft(draft), 0) / recentDrafts.length)
    : 0;

  return {
    dailyCount,
    dailyLimit: DAILY_GENERATION_LIMIT,
    dailyRemaining: Math.max(DAILY_GENERATION_LIMIT - dailyCount, 0),
    weeklyCount,
    weeklyLimit: WEEKLY_GENERATION_LIMIT,
    avgQualityScore,
    resetsAt: new Date(dayStart.getTime() + 24 * 60 * 60 * 1000).toISOString()
  };
}

export async function assertDailyGenerationAvailable(userId: string) {
  const usage = await getGenerationUsage(userId);
  if (usage.dailyCount >= DAILY_GENERATION_LIMIT) {
    throw new AppError("Daily generation limit reached. You can generate 2 posts per day.", 429, "DAILY_GENERATION_LIMIT");
  }
  return usage;
}
