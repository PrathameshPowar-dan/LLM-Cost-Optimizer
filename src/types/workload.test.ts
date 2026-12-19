import { describe, expect, it } from "vitest";
import { WorkloadSchema, type WorkloadLine } from "@/types/workload";

const validLine: WorkloadLine = {
  id: "line-1",
  label: "Support bot",
  provider: "openai",
  modelId: "gpt-5",
  monthlyRequests: 40_000,
  avgInputTokens: 2_500,
  avgOutputTokens: 300,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("WorkloadSchema", () => {
  it("accepts a valid multi-line workload", () => {
    const result = WorkloadSchema.safeParse({
      lines: [validLine, { ...validLine, id: "line-2", taskType: "classification_extraction", batchableShare: 1 }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects shares outside 0-1", () => {
    const result = WorkloadSchema.safeParse({ lines: [{ ...validLine, repeatedPrefixShare: 1.2 }] });
    expect(result.success).toBe(false);
  });

  it("rejects unknown task types and providers", () => {
    expect(WorkloadSchema.safeParse({ lines: [{ ...validLine, taskType: "poetry" }] }).success).toBe(false);
    expect(WorkloadSchema.safeParse({ lines: [{ ...validLine, provider: "acme" }] }).success).toBe(false);
  });

  it("rejects an empty workload and negative volumes", () => {
    expect(WorkloadSchema.safeParse({ lines: [] }).success).toBe(false);
    expect(WorkloadSchema.safeParse({ lines: [{ ...validLine, monthlyRequests: -1 }] }).success).toBe(false);
  });
});
