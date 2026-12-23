export const GEMINI_MODEL_ID = "gemini-3.5-flash-lite" as const;

export const INTAKE_LIMITS = {
  maxInputChars: 2_000,
  requestTimeoutMs: 10_000,
  maxOutputTokens: 2_048,
  reservedInputTokens: 8_000,
} as const;

export const DAILY_SPEND_CAP_USD = 4.5;

export const RATE_LIMITS = {
  intake: { maxRequests: 10, windowMs: 60 * 60 * 1000 },
  lead: { maxRequests: 5, windowMs: 60 * 60 * 1000 },
  report: { maxRequests: 20, windowMs: 60 * 60 * 1000 },
} as const;

export const EMAIL_LIMITS = {
  perAddressWindowMs: 24 * 60 * 60 * 1000,
  dailyTotal: 90,
} as const;

export const MAX_WORKLOAD_LINES = 10;
