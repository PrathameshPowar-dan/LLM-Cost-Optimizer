import { randomUUID } from "node:crypto";
import { DAILY_SPEND_CAP_USD, RATE_LIMITS } from "@/lib/config";
import { readJsonBody } from "@/lib/http";
import { clientKey, consumeRateLimit } from "@/lib/guard/rate-limit";
import { reserveDailySpend, settleDailySpend } from "@/lib/guard/spend-cap";
import { callGemini } from "@/lib/intake/gemini";
import { runIntake, type IntakeFailureReason } from "@/lib/intake/run";

export const maxDuration = 20;

const STATUS: Record<IntakeFailureReason, number> = {
  invalid_input: 400,
  ai_disabled: 503,
  rate_limited: 429,
  daily_cap_reached: 503,
  timeout: 504,
  ai_unavailable: 502,
  invalid_output: 422,
  not_a_workload: 422,
};

export async function POST(request: Request): Promise<Response> {
  const body = await readJsonBody(request, 16_000);
  const apiKey = process.env.GEMINI_API_KEY;

  const result = await runIntake(body, {
    aiEnabled: Boolean(apiKey) && process.env.INTAKE_AI_DISABLED !== "true",
    checkRateLimit: () => consumeRateLimit(clientKey(request.headers, "intake"), RATE_LIMITS.intake),
    reserveSpend: (usd) => reserveDailySpend(usd, DAILY_SPEND_CAP_USD),
    settleSpend: (reserved, actual) => settleDailySpend(reserved, actual),
    callModel: (description) => callGemini(apiKey ?? "", description),
    makeId: () => randomUUID(),
    reportError: (stage, error) => console.error(`[intake] ${stage} failed`, error),
  });

  return Response.json(result, { status: result.ok ? 200 : STATUS[result.reason] });
}
