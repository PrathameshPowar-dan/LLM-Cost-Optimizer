import { z } from "zod";
import { MAX_WORKLOAD_LINES } from "@/lib/config";

export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
] as const;

export const TASK_TYPES = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic_multistep",
] as const;

export const QUALITY_REQUIREMENTS = ["frontier", "good_enough", "cheapest"] as const;

export const ProviderSchema = z.enum(PROVIDERS);
export const TaskTypeSchema = z.enum(TASK_TYPES);
export const QualityRequirementSchema = z.enum(QUALITY_REQUIREMENTS);

const shareSchema = z.number().min(0).max(1);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().max(80).optional(),
  provider: ProviderSchema,
  modelId: z.string().min(1),
  monthlyRequests: z.number().int().nonnegative().max(10_000_000_000),
  avgInputTokens: z.number().int().nonnegative().max(2_000_000),
  avgOutputTokens: z.number().int().nonnegative().max(200_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: shareSchema,
  batchableShare: shareSchema,
});

export const WorkloadSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(MAX_WORKLOAD_LINES),
});

export type Provider = z.infer<typeof ProviderSchema>;
export type TaskType = z.infer<typeof TaskTypeSchema>;
export type QualityRequirement = z.infer<typeof QualityRequirementSchema>;
export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;
export type Workload = z.infer<typeof WorkloadSchema>;
