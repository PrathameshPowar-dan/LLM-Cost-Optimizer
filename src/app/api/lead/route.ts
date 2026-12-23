import { RATE_LIMITS } from "@/lib/config";
import { readJsonBody } from "@/lib/http";
import { clientKey, consumeRateLimit } from "@/lib/guard/rate-limit";
import { runLead } from "@/lib/lead/run";
import type { LeadFailureReason } from "@/lib/lead/schema";
import { createEmailSender, emailsSentSince, emailsSentTo, markEmailSent, saveLead } from "@/lib/lead/store";
import { findReportSummary } from "@/lib/report/store";

const STATUS: Record<LeadFailureReason, number> = {
  invalid_input: 400,
  rate_limited: 429,
  report_not_found: 404,
  unavailable: 503,
};

export async function POST(request: Request): Promise<Response> {
  const body = await readJsonBody(request, 4_000);

  const result = await runLead(body, {
    checkRateLimit: () => consumeRateLimit(clientKey(request.headers, "lead"), RATE_LIMITS.lead),
    findReport: findReportSummary,
    emailsSentTo,
    emailsSentSince,
    saveLead,
    markEmailSent,
    sendEmail: createEmailSender(),
    reportError: (stage, error) => console.error(`[lead] ${stage} failed`, error),
  });

  return Response.json(result, { status: result.ok ? 200 : STATUS[result.reason] });
}
