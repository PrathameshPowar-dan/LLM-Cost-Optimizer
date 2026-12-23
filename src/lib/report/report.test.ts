import { describe, expect, it, vi } from "vitest";
import { analyzeWorkload } from "@/lib/engine";
import type { Workload } from "@/types/workload";
import { runCreateReport } from "./create";
import { isReportId } from "./id";
import { toPublicResult } from "./public";

const WORKLOAD: Workload = {
  lines: [
    {
      id: "line-1",
      label: "Acme Corp support bot",
      provider: "openai",
      modelId: "gpt-6.3-astra",
      monthlyRequests: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 300,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
    },
  ],
};

describe("runCreateReport", () => {
  it("recomputes the result on the server instead of trusting numbers from the browser", async () => {
    const saveReport = vi.fn(async () => "cmreport000000000000001");
    const forged = { workload: WORKLOAD, result: { totals: { annualSavings: 9_999_999 } } };

    const response = await runCreateReport(forged, { checkRateLimit: async () => true, saveReport });

    expect(response).toEqual({ ok: true, id: "cmreport000000000000001" });
    expect(saveReport).toHaveBeenCalledWith(WORKLOAD, analyzeWorkload(WORKLOAD));
  });

  it("rejects invalid workloads and unknown models without saving", async () => {
    const saveReport = vi.fn(async () => "x");
    const unknownModel = { lines: [{ ...WORKLOAD.lines[0], modelId: "gpt-retired" }] };

    for (const body of [null, { workload: { lines: [] } }, { workload: unknownModel }]) {
      expect(await runCreateReport(body, { checkRateLimit: async () => true, saveReport })).toMatchObject({
        ok: false,
        reason: "invalid_input",
      });
    }
    expect(saveReport).not.toHaveBeenCalled();
  });

  it("stops rate-limited requests and reports database failures as retryable", async () => {
    const saveReport = vi.fn(async () => "x");
    expect(await runCreateReport({ workload: WORKLOAD }, { checkRateLimit: async () => false, saveReport })).toMatchObject({
      reason: "rate_limited",
    });
    expect(saveReport).not.toHaveBeenCalled();

    const failing = vi.fn(async () => Promise.reject(new Error("db down")));
    expect(await runCreateReport({ workload: WORKLOAD }, { checkRateLimit: async () => true, saveReport: failing })).toMatchObject({
      reason: "unavailable",
    });
  });
});

describe("public reports", () => {
  it("strips the free-text line names, which often contain a company name", () => {
    const result = analyzeWorkload(WORKLOAD);
    expect(result.lines[0].label).toBe("Acme Corp support bot");

    const shared = toPublicResult(result);
    expect(JSON.stringify(shared)).not.toContain("Acme");
    expect(shared.totals).toEqual(result.totals);
  });

  it("only accepts ids shaped like the ones the database generates", () => {
    expect(isReportId("cmabc123def456ghi789jkl0")).toBe(true);
    expect(isReportId("../admin")).toBe(false);
    expect(isReportId("CMABC123DEF456GHI789JKL0")).toBe(false);
    expect(isReportId("")).toBe(false);
  });
});
