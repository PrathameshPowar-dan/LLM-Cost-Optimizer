import { z } from "zod";
import { MODELS } from "@/data/models";
import { MAX_WORKLOAD_LINES } from "@/lib/config";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from "@/types/workload";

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

const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

export const IntakeLineSchema = z.object({
  label: z.string(),
  modelMentioned: z.string(),
  modelId: z.enum(MODEL_IDS),
  monthlyRequests: z.number().int().min(0).max(10_000_000_000),
  avgInputTokens: z.number().int().min(0).max(2_000_000),
  avgOutputTokens: z.number().int().min(0).max(200_000),
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  statedFields: z.array(z.enum(INFERABLE_FIELDS)),
  assumption: z.string(),
});

export const IntakeOutputSchema = z.object({
  isWorkloadDescription: z.boolean(),
  lines: z.array(IntakeLineSchema).max(MAX_WORKLOAD_LINES),
});

export type IntakeOutput = z.infer<typeof IntakeOutputSchema>;

export interface ExtractedLine {
  line: WorkloadLine;
  modelMentioned: string;
  inferredFields: InferableField[];
  assumption: string;
}

const GEMINI_SCHEMA_KEYS = new Set(["type", "title", "description", "enum", "items", "anyOf", "properties", "required"]);

function stripUnsupported(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(stripUnsupported);
  if (node === null || typeof node !== "object") return node;
  const entries = Object.entries(node).filter(([key]) => GEMINI_SCHEMA_KEYS.has(key));
  return Object.fromEntries(
    entries.map(([key, value]) =>
      key === "properties" && value && typeof value === "object"
        ? [key, Object.fromEntries(Object.entries(value).map(([k, v]) => [k, stripUnsupported(v)]))]
        : [key, stripUnsupported(value)],
    ),
  );
}

export const INTAKE_RESPONSE_JSON_SCHEMA = stripUnsupported(z.toJSONSchema(IntakeOutputSchema));
