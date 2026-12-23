import { RATE_LIMITS } from "@/lib/config";
import { readJsonBody } from "@/lib/http";
import { clientKey, consumeRateLimit } from "@/lib/guard/rate-limit";
import { runCreateReport } from "@/lib/report/create";
import { saveReport } from "@/lib/report/store";

const STATUS = { invalid_input: 400, rate_limited: 429, unavailable: 503 } as const;
const MAX_BODY_BYTES = 32_000;

export async function POST(request: Request): Promise<Response> {
  const body = await readJsonBody(request, MAX_BODY_BYTES);

  const result = await runCreateReport(body, {
    checkRateLimit: () => consumeRateLimit(clientKey(request.headers, "report"), RATE_LIMITS.report),
    saveReport,
    reportError: (error) => console.error("[report] save failed", error),
  });

  return Response.json(result, { status: result.ok ? 201 : STATUS[result.reason] });
}

