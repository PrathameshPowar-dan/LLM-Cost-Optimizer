import { z } from "zod";
import { REPORT_ID_PATTERN } from "@/lib/report/id";

export const LEAD_INTENTS = ["report", "consult", "price_alert"] as const;
export type LeadIntent = (typeof LEAD_INTENTS)[number];

export const SPEND_BANDS = ["under_1k", "1k_10k", "10k_50k", "over_50k"] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];

export const SPEND_BAND_LABELS: Record<SpendBand, string> = {
  under_1k: "Under $1k a month",
  "1k_10k": "$1k–$10k a month",
  "10k_50k": "$10k–$50k a month",
  over_50k: "Over $50k a month",
};

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || undefined);

export const LeadRequestSchema = z.object({
  reportId: z.string().regex(REPORT_ID_PATTERN),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  companyName: optionalText(120),
  role: optionalText(80),
  spendBand: z.enum(SPEND_BANDS).optional(),
  intent: z.enum(LEAD_INTENTS),
  website: z.string().max(500).optional(),
});

export type LeadRequest = z.infer<typeof LeadRequestSchema>;

export type LeadFailureReason = "invalid_input" | "rate_limited" | "report_not_found" | "unavailable";

export type LeadResponse =
  | { ok: true; emailed: boolean; message: string }
  | { ok: false; reason: LeadFailureReason; message: string };
