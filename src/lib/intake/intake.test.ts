import { describe, expect, it, vi } from "vitest";
import { INTAKE_LIMITS } from "@/lib/config";
import { parseIntakeOutput } from "./parse";
import { IntakeTimeoutError, MAX_INTAKE_COST_USD, intakeCostUsd, runIntake, type IntakeDeps } from "./run";

const ids = (i: number) => `line-${i}`;
const DESC = "Support bot on GPT-4-class models, 40k chats a month.";

function modelLine(overrides: Record<string, unknown> = {}) {
  return {
    label: "Support bot",
    modelMentioned: "GPT-4-class",
    modelId: "gpt-6.2-sol",
    monthlyRequests: 160_000,
    avgInputTokens: 4_000,
    avgOutputTokens: 250,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0,
    statedFields: ["taskType", "taskType"],
    assumption: "Assumed each chat is about 4 model calls.",
    ...overrides,
  };
}

function output(lines: unknown[], isWorkloadDescription = true): string {
  return JSON.stringify({ isWorkloadDescription, lines });
}

describe("parseIntakeOutput (LLM output validation)", () => {
  it("accepts schema-valid output, derives the provider and marks every unstated field as inferred", () => {
    const result = parseIntakeOutput(
      output([modelLine(), modelLine({ label: "Ticket tagging", modelId: "claude-haiku-5-5", taskType: "classification_extraction", batchableShare: 1 })]),
      DESC,
      ids,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines).toHaveLength(2);
    expect(result.lines[0].line).toMatchObject({ id: "line-0", provider: "openai", modelId: "gpt-6.2-sol" });
    expect(result.lines[1].line.provider).toBe("anthropic");
    expect(result.lines[0].inferredFields).toEqual([
      "modelId",
      "monthlyRequests",
      "avgInputTokens",
      "avgOutputTokens",
      "qualityRequirement",
      "repeatedPrefixShare",
      "batchableShare",
    ]);
    expect(result.lines[0].modelMentioned).toBe("GPT-4-class");
  });

  it("overrides the model's 'stated' claim when the number never appears in the user's text", () => {
    const claimsStated = modelLine({ statedFields: ["monthlyRequests", "avgInputTokens", "repeatedPrefixShare"] });
    const vague = parseIntakeOutput(output([claimsStated]), "Support bot, about 40k chats a month, long system prompt.", ids);
    expect(vague.ok && vague.lines[0].inferredFields).toEqual(
      expect.arrayContaining(["monthlyRequests", "avgInputTokens", "repeatedPrefixShare"]),
    );

    const explicit = parseIntakeOutput(output([claimsStated]), "160k calls/month, 4,000 input tokens each, 60% is a shared prefix.", ids);
    expect(explicit.ok && explicit.lines[0].inferredFields).not.toEqual(
      expect.arrayContaining(["monthlyRequests"]),
    );
    expect(explicit.ok && explicit.lines[0].inferredFields).not.toContain("avgInputTokens");
    expect(explicit.ok && explicit.lines[0].inferredFields).not.toContain("repeatedPrefixShare");
  });

  it("rejects text that is not JSON", () => {
    expect(parseIntakeOutput("Sure! Here is your workload: ...", DESC, ids)).toEqual({ ok: false, reason: "invalid_json" });
  });

  it("rejects a model ID that is not in the catalog", () => {
    const result = parseIntakeOutput(output([modelLine({ modelId: "gpt-4" })]), DESC, ids);
    expect(result).toMatchObject({ ok: false, reason: "schema_mismatch" });
  });

  it("rejects out-of-range shares, negative volumes and unknown task types", () => {
    expect(parseIntakeOutput(output([modelLine({ repeatedPrefixShare: 1.5 })]), DESC, ids)).toMatchObject({ ok: false, reason: "schema_mismatch" });
    expect(parseIntakeOutput(output([modelLine({ monthlyRequests: -5 })]), DESC, ids)).toMatchObject({ ok: false, reason: "schema_mismatch" });
    expect(parseIntakeOutput(output([modelLine({ taskType: "poetry" })]), DESC, ids)).toMatchObject({ ok: false, reason: "schema_mismatch" });
  });

  it("rejects missing fields and more lines than the form allows", () => {
    const { assumption: _omit, ...missing } = modelLine();
    void _omit;
    expect(parseIntakeOutput(output([missing]), DESC, ids)).toMatchObject({ ok: false, reason: "schema_mismatch" });
    expect(parseIntakeOutput(output(Array.from({ length: 11 }, () => modelLine())), DESC, ids)).toMatchObject({ ok: false, reason: "schema_mismatch" });
  });

  it("distinguishes 'not a workload' and empty output from malformed output", () => {
    expect(parseIntakeOutput(output([], false), DESC, ids)).toEqual({ ok: false, reason: "not_a_workload" });
    expect(parseIntakeOutput(output([]), DESC, ids)).toEqual({ ok: false, reason: "no_lines" });
  });
});

function deps(overrides: Partial<IntakeDeps> = {}): IntakeDeps {
  return {
    aiEnabled: true,
    checkRateLimit: vi.fn(async () => true),
    reserveSpend: vi.fn(async () => true),
    settleSpend: vi.fn(async () => undefined),
    callModel: vi.fn(async () => ({ text: output([modelLine()]), usage: { inputTokens: 3_000, outputTokens: 400 } })),
    makeId: ids,
    ...overrides,
  };
}

describe("runIntake (abuse protection and fallback)", () => {
  it("returns extracted lines and settles the reservation to the real cost", async () => {
    const d = deps();
    const result = await runIntake({ description: "40k support chats a month on GPT-4" }, d);
    expect(result.ok).toBe(true);
    expect(d.reserveSpend).toHaveBeenCalledWith(MAX_INTAKE_COST_USD);
    expect(d.settleSpend).toHaveBeenCalledWith(MAX_INTAKE_COST_USD, intakeCostUsd({ inputTokens: 3_000, outputTokens: 400 }));
  });

  it("rejects over-length input before spending anything", async () => {
    const d = deps();
    const result = await runIntake({ description: "x".repeat(INTAKE_LIMITS.maxInputChars + 1) }, d);
    expect(result).toMatchObject({ ok: false, reason: "invalid_input" });
    expect(d.checkRateLimit).not.toHaveBeenCalled();
    expect(d.callModel).not.toHaveBeenCalled();
  });

  it("never calls the model when the AI is off, the IP is rate limited or the daily cap is reached", async () => {
    const off = deps({ aiEnabled: false });
    expect(await runIntake({ description: "chat bot" }, off)).toMatchObject({ reason: "ai_disabled" });
    expect(off.callModel).not.toHaveBeenCalled();

    const limited = deps({ checkRateLimit: vi.fn(async () => false) });
    expect(await runIntake({ description: "chat bot" }, limited)).toMatchObject({ reason: "rate_limited" });
    expect(limited.reserveSpend).not.toHaveBeenCalled();
    expect(limited.callModel).not.toHaveBeenCalled();

    const capped = deps({ reserveSpend: vi.fn(async () => false) });
    expect(await runIntake({ description: "chat bot" }, capped)).toMatchObject({ reason: "daily_cap_reached" });
    expect(capped.callModel).not.toHaveBeenCalled();
  });

  it("falls back on timeout and keeps the full reservation, since a cancelled call may still be billed", async () => {
    const d = deps({ callModel: vi.fn(async () => Promise.reject(new IntakeTimeoutError())) });
    const result = await runIntake({ description: "chat bot" }, d);
    expect(result).toMatchObject({ ok: false, reason: "timeout" });
    if (!result.ok) expect(result.message).toContain("form below");
    expect(d.settleSpend).not.toHaveBeenCalled();
  });

  it("falls back when the model returns schema-invalid data, still recording what it cost", async () => {
    const d = deps({ callModel: vi.fn(async () => ({ text: '{"lines": "oops"}', usage: { inputTokens: 3_000, outputTokens: 50 } })) });
    expect(await runIntake({ description: "chat bot" }, d)).toMatchObject({ ok: false, reason: "invalid_output" });
    expect(d.settleSpend).toHaveBeenCalledOnce();
  });

  it("fails closed when the rate-limit store is unreachable", async () => {
    const d = deps({ checkRateLimit: vi.fn(async () => Promise.reject(new Error("db down"))) });
    expect(await runIntake({ description: "chat bot" }, d)).toMatchObject({ ok: false, reason: "ai_unavailable" });
    expect(d.callModel).not.toHaveBeenCalled();
  });

  it("keeps the worst-case cost per call far below the daily cap", () => {
    expect(MAX_INTAKE_COST_USD).toBeLessThan(0.01);
  });
});
