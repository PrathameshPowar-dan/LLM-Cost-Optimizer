import { analyzeWorkload, UnknownModelError, type WorkloadResult } from "@/lib/engine";
import { WorkloadSchema, type Workload } from "@/types/workload";

export type CreateReportResponse =
  | { ok: true; id: string }
  | { ok: false; reason: "invalid_input" | "rate_limited" | "unavailable"; message: string };

export interface CreateReportDeps {
  checkRateLimit: () => Promise<boolean>;
  saveReport: (workload: Workload, result: WorkloadResult) => Promise<string>;
  reportError?: (error: unknown) => void;
}

const MESSAGES = {
  invalid_input: "That workload isn't valid. Check the form and try again.",
  rate_limited: "Too many reports from your network. Try again in an hour.",
  unavailable: "We couldn't save the report right now. Please try again in a minute.",
} as const;

function fail(reason: keyof typeof MESSAGES): CreateReportResponse {
  return { ok: false, reason, message: MESSAGES[reason] };
}

export async function runCreateReport(body: unknown, deps: CreateReportDeps): Promise<CreateReportResponse> {
  const parsed = WorkloadSchema.safeParse((body as { workload?: unknown } | null)?.workload);
  if (!parsed.success) return fail("invalid_input");

  let result: WorkloadResult;
  try {
    result = analyzeWorkload(parsed.data);
  } catch (error) {
    if (error instanceof UnknownModelError) return fail("invalid_input");
    throw error;
  }

  try {
    if (!(await deps.checkRateLimit())) return fail("rate_limited");
    return { ok: true, id: await deps.saveReport(parsed.data, result) };
  } catch (error) {
    deps.reportError?.(error);
    return fail("unavailable");
  }
}
