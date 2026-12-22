import { z } from "zod";
import { MAX_WORKLOAD_LINES } from "@/lib/config";
import { INFERABLE_FIELDS, type ExtractedLine, type InferableField } from "@/lib/intake/fields";
import { getModel } from "@/data/models";
import {
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
  WorkloadSchema,
  type QualityRequirement,
  type TaskType,
  type Workload,
} from "@/types/workload";

export const NUMERIC_INPUTS = [
  "monthlyRequests",
  "avgInputTokens",
  "avgOutputTokens",
  "prefixPercent",
  "batchPercent",
] as const;

export type NumericInput = (typeof NUMERIC_INPUTS)[number];

export const FormLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(80),
  modelId: z.string(),
  monthlyRequests: z.string(),
  avgInputTokens: z.string(),
  avgOutputTokens: z.string(),
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  prefixPercent: z.string(),
  batchPercent: z.string(),
  inferred: z.array(z.enum(INFERABLE_FIELDS)),
  assumption: z.string(),
  modelMentioned: z.string(),
});

export const FormStateSchema = z.object({
  version: z.literal(1),
  lines: z.array(FormLineSchema).min(1).max(MAX_WORKLOAD_LINES),
});

export type FormLine = z.infer<typeof FormLineSchema>;
export type FormState = z.infer<typeof FormStateSchema>;

export const FIELD_FOR_INPUT: Record<NumericInput | "modelId" | "taskType" | "qualityRequirement", InferableField> = {
  modelId: "modelId",
  monthlyRequests: "monthlyRequests",
  avgInputTokens: "avgInputTokens",
  avgOutputTokens: "avgOutputTokens",
  taskType: "taskType",
  qualityRequirement: "qualityRequirement",
  prefixPercent: "repeatedPrefixShare",
  batchPercent: "batchableShare",
};

export function newLine(id: string): FormLine {
  return {
    id,
    label: "",
    modelId: "gpt-6.3-astra",
    monthlyRequests: "100000",
    avgInputTokens: "2000",
    avgOutputTokens: "300",
    taskType: "chat" satisfies TaskType,
    qualityRequirement: "good_enough" satisfies QualityRequirement,
    prefixPercent: "50",
    batchPercent: "0",
    inferred: [],
    assumption: "",
    modelMentioned: "",
  };
}

export const DEFAULT_FORM_STATE: FormState = { version: 1, lines: [newLine("line-1")] };

function percent(share: number): string {
  return String(Math.round(share * 100));
}

export function fromExtracted(lines: ExtractedLine[]): FormState {
  return {
    version: 1,
    lines: lines.slice(0, MAX_WORKLOAD_LINES).map(({ line, inferredFields, assumption, modelMentioned }) => ({
      id: line.id,
      label: line.label ?? "",
      modelId: line.modelId,
      monthlyRequests: String(line.monthlyRequests),
      avgInputTokens: String(line.avgInputTokens),
      avgOutputTokens: String(line.avgOutputTokens),
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      prefixPercent: percent(line.repeatedPrefixShare),
      batchPercent: percent(line.batchableShare),
      inferred: inferredFields,
      assumption,
      modelMentioned,
    })),
  };
}

export type LineErrors = Partial<Record<NumericInput | "modelId", string>>;

export type ToWorkloadResult =
  | { ok: true; workload: Workload }
  | { ok: false; errors: Record<string, LineErrors> };

const LIMITS: Record<NumericInput, { max: number; message: string }> = {
  monthlyRequests: { max: 10_000_000_000, message: "Enter a whole number of requests." },
  avgInputTokens: { max: 2_000_000, message: "Enter 0 to 2,000,000 tokens." },
  avgOutputTokens: { max: 200_000, message: "Enter 0 to 200,000 tokens." },
  prefixPercent: { max: 100, message: "Enter 0 to 100%." },
  batchPercent: { max: 100, message: "Enter 0 to 100%." },
};

function parseInput(raw: string, field: NumericInput): number | null {
  const value = Number(raw.replace(/,/g, "").trim());
  if (raw.trim() === "" || !Number.isFinite(value) || value < 0 || value > LIMITS[field].max) return null;
  return field === "prefixPercent" || field === "batchPercent" ? value : Math.round(value);
}

export function toWorkload(state: FormState): ToWorkloadResult {
  const errors: Record<string, LineErrors> = {};
  const lines = state.lines.map((form) => {
    const lineErrors: LineErrors = {};
    const values = Object.fromEntries(
      NUMERIC_INPUTS.map((field) => {
        const value = parseInput(form[field], field);
        if (value === null) lineErrors[field] = LIMITS[field].message;
        return [field, value ?? 0];
      }),
    ) as Record<NumericInput, number>;

    const model = getModel(form.modelId);
    if (!model) lineErrors.modelId = "Choose a model.";
    if (Object.keys(lineErrors).length > 0) errors[form.id] = lineErrors;

    return {
      id: form.id,
      label: form.label.trim() || undefined,
      provider: model?.provider ?? "openai",
      modelId: form.modelId,
      monthlyRequests: values.monthlyRequests,
      avgInputTokens: values.avgInputTokens,
      avgOutputTokens: values.avgOutputTokens,
      taskType: form.taskType,
      qualityRequirement: form.qualityRequirement,
      repeatedPrefixShare: values.prefixPercent / 100,
      batchableShare: values.batchPercent / 100,
    };
  });

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const parsed = WorkloadSchema.safeParse({ lines });
  return parsed.success ? { ok: true, workload: parsed.data } : { ok: false, errors: {} };
}
