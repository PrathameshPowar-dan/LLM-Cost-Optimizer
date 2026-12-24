import { describe, expect, it } from "vitest";
import { getModel } from "@/data/models";
import type { WorkloadLine } from "@/types/workload";
import { UnknownModelError, analyzeLine, analyzeWorkload } from "@/lib/engine";
import { allocationCost, effectivePrices } from "@/lib/engine/pricing";
import { CACHE_WINDOWS_PER_MONTH } from "@/lib/engine/assumptions";

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "l1",
    provider: "anthropic",
    modelId: "claude-opus-5-5",
    monthlyRequests: 10_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "frontier",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

function model(id: string) {
  const spec = getModel(id);
  if (!spec) throw new Error(`missing ${id}`);
  return spec;
}

describe("cost engine", () => {
  it("computes current monthly cost from list prices", () => {
    const result = analyzeLine(line());
    expect(result.currentMonthly).toBeCloseTo(140, 10);
  });

  it("keeps frontier lines on a frontier model and routes only the assumed easy share", () => {
    const result = analyzeLine(line());
    expect(result.recommendedModelId).toBe("gemini-helium");
    expect(result.recommendedTier).toBe("frontier");
    expect(result.routing).toEqual({ modelId: "claude-haiku-5-5", displayName: "Claude Haiku 5.5", share: 0.3 });
    expect(result.levers.downgrade).toBeCloseTo(87.5, 10);
    expect(result.levers.routing).toBeCloseTo(14.7, 10);
    expect(result.optimizedMonthly).toBeCloseTo(37.8, 10);
  });

  it("downgrades a good-enough classification job to the cheapest strong-tier model", () => {
    const result = analyzeLine(
      line({ taskType: "classification_extraction", qualityRequirement: "good_enough", monthlyRequests: 200_000, avgInputTokens: 500, avgOutputTokens: 20 }),
    );
    expect(result.currentMonthly).toBeCloseTo(480, 10);
    expect(["strong", "frontier"]).toContain(result.recommendedTier);
    expect(result.routing).toBeNull();
    expect(result.levers.downgrade).toBeCloseTo(468, 10);
    expect(result.optimizedMonthly).toBeCloseTo(12, 10);
    expect(result.options).toHaveLength(3);
    expect(result.options[0].modelId).toBe(result.recommendedModelId);
    expect(result.options.every((o) => o.tier !== "basic")).toBe(true);
  });

  it("derives tiers from the benchmark index with a lower bar for easy tasks", () => {
    const luna = model("gpt-6-luna");
    expect(luna.qualityTiers.chat).toBe("basic");
    expect(luna.qualityTiers.classification_extraction).toBe("strong");
    expect(model("gpt-6.2-sol").qualityTiers.code_generation).toBe("frontier");
    expect(model("openai/gpt-oss-20b").qualityTiers.classification_extraction).toBe("basic");
  });

  it("applies caching to the target model only, so levers are not double-counted", () => {
    const input = line({
      qualityRequirement: "good_enough",
      monthlyRequests: 100_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 300,
      repeatedPrefixShare: 0.75,
      batchableShare: 0.4,
    });
    const result = analyzeLine(input);
    const { downgrade, routing, caching, batch } = result.levers;

    expect(result.recommendedModelId).toBe("claude-haiku-5-5");
    expect(downgrade + routing + caching + batch).toBeCloseTo(result.currentMonthly - result.optimizedMonthly, 9);

    const target = allocationCost(model("claude-haiku-5-5"), input, 1);
    const current = allocationCost(model("claude-opus-5-5"), input, 1);
    expect(caching).toBeCloseTo(target.base - target.cached, 9);
    expect(caching).toBeCloseTo(55 - 30.9808, 9);
    expect(caching).toBeLessThan(current.base - current.cached);
  });

  it("charges cache writes once per cache window and reads for the rest", () => {
    const input = line({ monthlyRequests: 100_000, avgInputTokens: 4_000, avgOutputTokens: 300, repeatedPrefixShare: 0.75 });
    const cost = allocationCost(model("claude-haiku-5-5"), input, 1);
    const writes = CACHE_WINDOWS_PER_MONTH;
    const expected = (100_000 * 1_000 * 0.1 + 3_000 * (writes * 0.125 + (100_000 - writes) * 0.01) + 100_000 * 300 * 0.5) / 1e6;
    expect(cost.cached).toBeCloseTo(expected, 9);
  });

  it("skips caching when the repeated prefix is below the minimum cacheable size", () => {
    const cost = allocationCost(model("claude-haiku-5-5"), line({ avgInputTokens: 1_000, repeatedPrefixShare: 0.5 }), 1);
    expect(cost.cached).toBe(cost.base);
  });

  it("stacks batch on cache where the provider allows it and picks the cheaper one where it does not", () => {
    const input = line({ monthlyRequests: 100_000, avgInputTokens: 4_000, avgOutputTokens: 300, repeatedPrefixShare: 0.75, batchableShare: 1 });

    const groq = allocationCost(model("openai/gpt-oss-120b"), input, 1);
    expect(groq.batched).toBeCloseTo(Math.min(groq.cached, groq.base * 0.5), 9);
    expect(groq.batched).toBeCloseTo(76.65, 9);

    const anthropic = allocationCost(model("claude-haiku-5-5"), input, 1);
    expect(anthropic.batched).toBeCloseTo(anthropic.cached * 0.5, 9);
  });

  it("applies the Meterline 20% discount last, on the optimised cost", () => {
    const result = analyzeLine(line({ repeatedPrefixShare: 0.8, avgInputTokens: 5_000, batchableShare: 0.5 }));
    expect(result.levers.meterline).toBeCloseTo(result.optimizedMonthly * 0.2, 9);
    expect(result.withMeterlineMonthly).toBeCloseTo(result.optimizedMonthly * 0.8, 9);
  });

  it("never recommends a more expensive setup and reports an already-efficient line honestly", () => {
    const result = analyzeWorkload({
      lines: [
        line({
          provider: "mistral",
          modelId: "ministral-3-3b-25-12",
          taskType: "classification_extraction",
          qualityRequirement: "cheapest",
          avgInputTokens: 500,
          avgOutputTokens: 20,
        }),
      ],
    });
    const [only] = result.lines;
    expect(only.recommendedModelId).toBe("ministral-3-3b-25-12");
    expect(only.optimizedMonthly).toBeLessThanOrEqual(only.currentMonthly);
    expect(result.totals.monthlySavings).toBe(0);
    expect(result.verdict).toBe("low");
    expect(only.reason).toContain("already the cheapest");
  });

  it("uses long-context prices above the provider threshold", () => {
    const haiku = model("claude-haiku-5-5");
    expect(effectivePrices(haiku, 100_000).inputPerMTok).toBe(0.1);
    expect(effectivePrices(haiku, 150_000).inputPerMTok).toBe(0.5);
  });

  it("totals lines, annualises savings and flags high-savings workloads", () => {
    const result = analyzeWorkload({
      lines: [
        line({ id: "a", monthlyRequests: 400_000, avgInputTokens: 3_000, qualityRequirement: "good_enough" }),
        line({ id: "b", taskType: "classification_extraction", qualityRequirement: "cheapest", monthlyRequests: 200_000 }),
      ],
    });
    const sumCurrent = result.lines.reduce((s, l) => s + l.currentMonthly, 0);
    expect(result.totals.currentMonthly).toBeCloseTo(sumCurrent, 9);
    expect(result.totals.annualSavings).toBeCloseTo(result.totals.monthlySavings * 12, 9);
    expect(result.verdict).toBe("high");
  });

  it("rejects models that are not in the catalog", () => {
    expect(() => analyzeLine(line({ modelId: "gpt-4" }))).toThrow(UnknownModelError);
  });

  it("carries each line's volumes into the result so shared reports can show them", () => {
    const result = analyzeLine(line({ repeatedPrefixShare: 0.4, batchableShare: 0.25 }));
    expect(result.volume).toEqual({
      monthlyRequests: 10_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      repeatedPrefixShare: 0.4,
      batchableShare: 0.25,
    });
  });
});
