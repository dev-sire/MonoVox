import { USAGE_LIMITS } from "@/lib/usage-limits";

/** Keep in sync with USAGE_LIMITS.tts.maxCharsPerRequest (server-enforced). */
export const TEXT_MAX_LENGTH = USAGE_LIMITS.tts.maxCharsPerRequest;

/** Display-only estimate shown in the TTS UI ($ per character). */
export const COST_PER_UNIT = 0.0003;