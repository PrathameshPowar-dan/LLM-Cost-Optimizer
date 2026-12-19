import { describe, expect, it } from "vitest";
import { MODELS, PROVIDER_INFO, getModel } from "@/data/models";
import { PROVIDERS, TASK_TYPES } from "@/types/workload";

describe("model catalog", () => {
  it("has unique model ids", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers every provider with a flagship and a mid-tier model", () => {
    for (const provider of PROVIDERS) {
      const sizes = new Set(MODELS.filter((m) => m.provider === provider).map((m) => m.size));
      expect(sizes.has("flagship"), `${provider} flagship`).toBe(true);
      expect(sizes.has("mid"), `${provider} mid`).toBe(true);
    }
  });

  it("has positive prices, sane cache pricing, and a tier for every task type", () => {
    for (const m of MODELS) {
      expect(m.inputPerMTok).toBeGreaterThan(0);
      expect(m.outputPerMTok).toBeGreaterThan(0);
      if (m.cache) {
        expect(m.cache.readPerMTok).toBeLessThan(m.inputPerMTok);
      }
      if (m.batchDiscount !== null) {
        expect(m.batchDiscount).toBeGreaterThan(0);
        expect(m.batchDiscount).toBeLessThan(1);
      }
      for (const task of TASK_TYPES) {
        expect(m.qualityTiers[task]).toBeDefined();
      }
      expect(m.pricingSourceUrl).toBe(PROVIDER_INFO[m.provider].pricingUrl);
    }
  });

  it("looks up models by id", () => {
    expect(getModel("gpt-5")?.provider).toBe("openai");
    expect(getModel("does-not-exist")).toBeUndefined();
  });
});
