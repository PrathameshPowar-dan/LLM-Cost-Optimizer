import type { WorkloadLine } from "@/types/workload";

export const INFERABLE_FIELDS = [
  "modelId",
  "monthlyRequests",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixShare",
  "batchableShare",
] as const;

export type InferableField = (typeof INFERABLE_FIELDS)[number];

export interface ExtractedLine {
  line: WorkloadLine;
  modelMentioned: string;
  inferredFields: InferableField[];
  assumption: string;
}
