import { EMAIL_LIMITS } from "@/lib/config";
import { LeadRequestSchema, type LeadFailureReason, type LeadIntent, type LeadResponse } from "./schema";

export interface ReportSummary {
  id: string;
  currentMonthly: number;
  optimizedMonthly: number;
  annualSavings: number;
}

export interface LeadEmail {
  to: string;
  intent: LeadIntent;
  report: ReportSummary;
}

export interface NewLead {
  reportId: string;
  email: string;
  companyName?: string;
  role?: string;
  spendBand?: string;
  intent: LeadIntent;
}

export interface LeadDeps {
  checkRateLimit: () => Promise<boolean>;
  findReport: (id: string) => Promise<ReportSummary | null>;
  emailsSentTo: (email: string, since: Date) => Promise<number>;
  emailsSentSince: (since: Date) => Promise<number>;
  saveLead: (lead: NewLead) => Promise<string>;
  markEmailSent: (leadId: string) => Promise<void>;
  sendEmail: ((email: LeadEmail) => Promise<void>) | null;
  now?: () => Date;
  reportError?: (stage: "store" | "email", error: unknown) => void;
}

export const LEAD_MESSAGES = {
  invalid_input: "Enter a valid email address.",
  rate_limited: "Too many requests from your network. Try again in an hour.",
  report_not_found: "We couldn't find that report. Recalculate and try again.",
  unavailable: "We couldn't save that right now. Please try again in a minute.",
  emailed: "Done. Check your inbox for the report link.",
  saved: "Done. We've saved your details. Your report link is below.",
  alreadyEmailed: "Done. We emailed this address earlier today, so we didn't send another. Your report link is below.",
} as const;

function fail(reason: LeadFailureReason): LeadResponse {
  return { ok: false, reason, message: LEAD_MESSAGES[reason] };
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export async function runLead(body: unknown, deps: LeadDeps): Promise<LeadResponse> {
  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) return fail("invalid_input");
  const { website, ...lead } = parsed.data;

  if (website) return { ok: true, emailed: true, message: LEAD_MESSAGES.emailed };

  const now = deps.now?.() ?? new Date();
  let leadId: string;
  let report: ReportSummary | null;
  let canEmail = false;

  try {
    if (!(await deps.checkRateLimit())) return fail("rate_limited");
    report = await deps.findReport(lead.reportId);
    if (!report) return fail("report_not_found");

    leadId = await deps.saveLead(lead);

    if (deps.sendEmail) {
      const [sentToAddress, sentToday] = await Promise.all([
        deps.emailsSentTo(lead.email, new Date(now.getTime() - EMAIL_LIMITS.perAddressWindowMs)),
        deps.emailsSentSince(startOfUtcDay(now)),
      ]);
      if (sentToAddress > 0) return { ok: true, emailed: false, message: LEAD_MESSAGES.alreadyEmailed };
      canEmail = sentToday < EMAIL_LIMITS.dailyTotal;
    }
  } catch (error) {
    deps.reportError?.("store", error);
    return fail("unavailable");
  }

  if (!canEmail || !deps.sendEmail) return { ok: true, emailed: false, message: LEAD_MESSAGES.saved };

  try {
    await deps.sendEmail({ to: lead.email, intent: lead.intent, report });
    await deps.markEmailSent(leadId);
    return { ok: true, emailed: true, message: LEAD_MESSAGES.emailed };
  } catch (error) {
    deps.reportError?.("email", error);
    return { ok: true, emailed: false, message: LEAD_MESSAGES.saved };
  }
}
