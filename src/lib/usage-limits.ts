/**
 * Hard limits to protect Modal GPU credits ($30 free tier).
 * Tune these in one place — enforced server-side on TTS + voice create.
 */
export const USAGE_LIMITS = {
  tts: {
    /** Max characters per single generation request */
    maxCharsPerRequest: 1500,
    /** Generations allowed per org in a rolling 1-minute window */
    perMinute: 3,
    /** Generations allowed per org in a rolling 1-hour window */
    perHour: 15,
    /** Generations allowed per org per calendar day (UTC) */
    perDay: 40,
    /** Total characters generated per org per calendar day (UTC) */
    maxCharsPerDay: 25_000,
    /** Reuse an identical generation from the last N hours instead of calling Modal */
    dedupeWindowHours: 24,
  },
  voiceCreate: {
    /** Custom voice creates per org in a rolling 1-hour window */
    perHour: 2,
    /** Custom voice creates per org per calendar day (UTC) */
    perDay: 5,
    /** Max custom voices an org can keep stored */
    maxCustomVoices: 25,
  },
} as const;

export function startOfUtcDay(date = new Date()): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function minutesAgo(n: number): Date {
  return new Date(Date.now() - n * 60_000);
}

export function hoursAgo(n: number): Date {
  return new Date(Date.now() - n * 60 * 60_000);
}