import { describe, expect, it } from "vitest";
import type { ExtractedLine } from "@/lib/intake/fields";
import { DEFAULT_FORM_STATE, FormStateSchema, fromExtracted, newLine, toWorkload } from "./workload-form";

describe("toWorkload", () => {
  it("converts the default form into a valid workload", () => {
    const result = toWorkload(DEFAULT_FORM_STATE);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.workload.lines[0]).toMatchObject({
      provider: "openai",
      modelId: "gpt-6.3-astra",
      monthlyRequests: 100_000,
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
    });
  });

  it("accepts thousands separators and turns percentages into shares", () => {
    const line = { ...newLine("a"), monthlyRequests: "1,200,000", prefixPercent: "35", batchPercent: "100" };
    const result = toWorkload({ version: 1, lines: [line] });
    expect(result.ok && result.workload.lines[0]).toMatchObject({
      monthlyRequests: 1_200_000,
      repeatedPrefixShare: 0.35,
      batchableShare: 1,
    });
  });

  it("reports a per-field error for blank, negative and out-of-range input", () => {
    const line = { ...newLine("a"), monthlyRequests: "", avgInputTokens: "-5", batchPercent: "120" };
    const result = toWorkload({ version: 1, lines: [line] });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors.a).sort()).toEqual(["avgInputTokens", "batchPercent", "monthlyRequests"]);
  });

  it("rejects a model that is not in the catalog", () => {
    const result = toWorkload({ version: 1, lines: [{ ...newLine("a"), modelId: "gpt-retired" }] });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.a.modelId).toBeDefined();
  });
});

describe("fromExtracted", () => {
  it("keeps inferred fields and the assumption, and round-trips to the same workload", () => {
    const extracted: ExtractedLine = {
      line: {
        id: "x1",
        label: "Ticket tagging",
        provider: "anthropic",
        modelId: "claude-sonnet-5-5",
        monthlyRequests: 200_000,
        avgInputTokens: 800,
        avgOutputTokens: 50,
        taskType: "classification_extraction",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.1,
        batchableShare: 1,
      },
      modelMentioned: "Sonnet",
      inferredFields: ["avgInputTokens", "avgOutputTokens"],
      assumption: "Short tickets.",
    };
    const state = fromExtracted([extracted]);
    expect(FormStateSchema.safeParse(state).success).toBe(true);
    expect(state.lines[0]).toMatchObject({ prefixPercent: "10", batchPercent: "100", inferred: extracted.inferredFields });
    const back = toWorkload(state);
    expect(back.ok && back.workload.lines[0]).toEqual(extracted.line);
  });
});
