import { z } from "zod";
import { getModel } from "@/data/models";
import { GEMINI_MODEL_ID, INTAKE_LIMITS } from "@/lib/config";
import { parseIntakeOutput } from "./parse";
import type { ExtractedLine } from "./schema";

export type IntakeFailureReason =
  | "invalid_input"
  | "ai_disabled"
  | "rate_limited"
  | "daily_cap_reached"
  | "timeout"
  | "ai_unavailable"
  | "invalid_output"
  | "not_a_workload";

export type IntakeResponse =
  | { ok: true; lines: ExtractedLine[] }
  | { ok: false; reason: IntakeFailureReason; message: string };

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface ModelCallResult {
  text: string;
  usage: TokenUsage | null;
}

export class IntakeTimeoutError extends Error {
  constructor() {
    super("Intake model call timed out");
    this.name = "IntakeTimeoutError";
  }
}

export interface IntakeDeps {
  aiEnabled: boolean;
  checkRateLimit: () => Promise<boolean>;
  reserveSpend: (usd: number) => Promise<boolean>;
  settleSpend: (reservedUsd: number, actualUsd: number) => Promise<void>;
  callModel: (description: string) => Promise<ModelCallResult>;
  makeId: (index: number) => string;
  reportError?: (stage: "guard" | "model" | "settle", error: unknown) => void;
}

export const IntakeRequestSchema = z.object({
  description: z.string().trim().min(1).max(INTAKE_LIMITS.maxInputChars),
});

const FALLBACK = "You can fill in the form below instead.";

export const FAILURE_MESSAGES: Record<IntakeFailureReason, string> = {
  invalid_input: `Describe your workload in 1 to ${INTAKE_LIMITS.maxInputChars.toLocaleString("en-US")} characters.`,
  ai_disabled: `The plain-English parser is switched off right now. ${FALLBACK}`,
  rate_limited: `You've used the parser a lot in the last hour. ${FALLBACK}`,
  daily_cap_reached: `The parser has hit today's usage limit and resets at midnight UTC. ${FALLBACK}`,
  timeout: `The parser took too long to respond. ${FALLBACK}`,
  ai_unavailable: `The parser is unavailable right now. ${FALLBACK}`,
  invalid_output: `We couldn't turn that description into workload lines. ${FALLBACK}`,
  not_a_workload: `That doesn't look like a description of an LLM workload. Try naming the model, the task and rough volumes, or use the form below.`,
};

function fail(reason: IntakeFailureReason): IntakeResponse {
  return { ok: false, reason, message: FAILURE_MESSAGES[reason] };
}

function intakePrices() {
  const model = getModel(GEMINI_MODEL_ID);
  if (!model) throw new Error(`Intake model ${GEMINI_MODEL_ID} missing from catalog`);
  return model;
}

export function intakeCostUsd(usage: TokenUsage): number {
  const { inputPerMTok, outputPerMTok } = intakePrices();
  return (usage.inputTokens * inputPerMTok + usage.outputTokens * outputPerMTok) / 1_000_000;
}

export const MAX_INTAKE_COST_USD = intakeCostUsd({
  inputTokens: INTAKE_LIMITS.reservedInputTokens,
  outputTokens: INTAKE_LIMITS.maxOutputTokens,
});

export async function runIntake(body: unknown, deps: IntakeDeps): Promise<IntakeResponse> {
  const request = IntakeRequestSchema.safeParse(body);
  if (!request.success) return fail("invalid_input");
  if (!deps.aiEnabled) return fail("ai_disabled");

  try {
    if (!(await deps.checkRateLimit())) return fail("rate_limited");
    if (!(await deps.reserveSpend(MAX_INTAKE_COST_USD))) return fail("daily_cap_reached");
  } catch (error) {
    deps.reportError?.("guard", error);
    return fail("ai_unavailable");
  }

  let result: ModelCallResult;
  try {
    result = await deps.callModel(request.data.description);
  } catch (error) {
    deps.reportError?.("model", error);
    return fail(error instanceof IntakeTimeoutError ? "timeout" : "ai_unavailable");
  }

  if (result.usage) {
    await deps.settleSpend(MAX_INTAKE_COST_USD, intakeCostUsd(result.usage)).catch((error) => deps.reportError?.("settle", error));
  }

  const parsed = parseIntakeOutput(result.text, request.data.description, deps.makeId);
  if (parsed.ok) return { ok: true, lines: parsed.lines };
  return fail(parsed.reason === "not_a_workload" ? "not_a_workload" : "invalid_output");
}
