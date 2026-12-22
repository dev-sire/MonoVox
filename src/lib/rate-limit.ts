import { prisma } from "@/lib/db";
import {
  USAGE_LIMITS,
  hoursAgo,
  minutesAgo,
  startOfUtcDay,
} from "@/lib/usage-limits";

export type RateLimitResult =
  | { ok: true }
  | { ok: false; code: "TOO_MANY_REQUESTS"; message: string };

/**
 * Enforce TTS generation rate + daily character budgets for an org.
 * Uses existing Generation rows — no Redis / extra services required.
 */
export async function checkTtsRateLimit(
  orgId: string,
  textLength: number,
): Promise<RateLimitResult> {
  const limits = USAGE_LIMITS.tts;
  const dayStart = startOfUtcDay();

  const [perMinute, perHour, dayGens] = await Promise.all([
    prisma.generation.count({
      where: { orgId, createdAt: { gte: minutesAgo(1) } },
    }),
    prisma.generation.count({
      where: { orgId, createdAt: { gte: hoursAgo(1) } },
    }),
    prisma.generation.findMany({
      where: { orgId, createdAt: { gte: dayStart } },
      select: { text: true },
    }),
  ]);

  if (perMinute >= limits.perMinute) {
    return {
      ok: false,
      code: "TOO_MANY_REQUESTS",
      message: `Rate limit: max ${limits.perMinute} generations per minute. Please wait a moment.`,
    };
  }

  if (perHour >= limits.perHour) {
    return {
      ok: false,
      code: "TOO_MANY_REQUESTS",
      message: `Rate limit: max ${limits.perHour} generations per hour. Try again later.`,
    };
  }

  if (dayGens.length >= limits.perDay) {
    return {
      ok: false,
      code: "TOO_MANY_REQUESTS",
      message: `Daily limit reached (${limits.perDay} generations/day). Resets at midnight UTC.`,
    };
  }

  const charsToday = dayGens.reduce((sum, g) => sum + g.text.length, 0);
  if (charsToday + textLength > limits.maxCharsPerDay) {
    const remaining = Math.max(0, limits.maxCharsPerDay - charsToday);
    return {
      ok: false,
      code: "TOO_MANY_REQUESTS",
      message: `Daily character budget exceeded (${limits.maxCharsPerDay.toLocaleString()} chars/day). ${remaining.toLocaleString()} remaining today.`,
    };
  }

  return { ok: true };
}

/**
 * Enforce custom voice creation rate + storage caps for an org.
 */
export async function checkVoiceCreateRateLimit(
  orgId: string,
): Promise<RateLimitResult> {
  const limits = USAGE_LIMITS.voiceCreate;
  const dayStart = startOfUtcDay();

  const [perHour, perDay, totalCustom] = await Promise.all([
    prisma.voice.count({
      where: {
        orgId,
        variant: "CUSTOM",
        createdAt: { gte: hoursAgo(1) },
      },
    }),
    prisma.voice.count({
      where: {
        orgId,
        variant: "CUSTOM",
        createdAt: { gte: dayStart },
      },
    }),
    prisma.voice.count({
      where: { orgId, variant: "CUSTOM" },
    }),
  ]);

  if (totalCustom >= limits.maxCustomVoices) {
    return {
      ok: false,
      code: "TOO_MANY_REQUESTS",
      message: `Voice limit reached (max ${limits.maxCustomVoices} custom voices). Delete unused voices to create new ones.`,
    };
  }

  if (perHour >= limits.perHour) {
    return {
      ok: false,
      code: "TOO_MANY_REQUESTS",
      message: `Rate limit: max ${limits.perHour} voice creates per hour. Try again later.`,
    };
  }

  if (perDay >= limits.perDay) {
    return {
      ok: false,
      code: "TOO_MANY_REQUESTS",
      message: `Daily limit reached (${limits.perDay} voice creates/day). Resets at midnight UTC.`,
    };
  }

  return { ok: true };
}

/**
 * Return an existing generation id if the same request was already made recently.
 * Avoids redundant Modal GPU calls for identical text + voice + settings.
 */
export async function findDuplicateGeneration(input: {
  orgId: string;
  voiceId: string;
  text: string;
  temperature: number;
  topP: number;
  topK: number;
  repetitionPenalty: number;
}): Promise<string | null> {
  const since = hoursAgo(USAGE_LIMITS.tts.dedupeWindowHours);

  const existing = await prisma.generation.findFirst({
    where: {
      orgId: input.orgId,
      voiceId: input.voiceId,
      text: input.text,
      temperature: input.temperature,
      topP: input.topP,
      topK: input.topK,
      repetitionPenalty: input.repetitionPenalty,
      r2ObjectKey: { not: null },
      createdAt: { gte: since },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });

  return existing?.id ?? null;
}