import { getModel } from "@/data/models";
import { WorkloadLineSchema, type WorkloadLine } from "@/types/workload";
import { INFERABLE_FIELDS, IntakeOutputSchema, type ExtractedLine, type InferableField } from "./schema";

export type ParseFailureReason = "invalid_json" | "schema_mismatch" | "not_a_workload" | "no_lines";

export type ParseResult =
  | { ok: true; lines: ExtractedLine[] }
  | { ok: false; reason: ParseFailureReason; detail?: string };

const NUMERIC_FIELDS = [
  "monthlyRequests",
  "avgInputTokens",
  "avgOutputTokens",
  "repeatedPrefixShare",
  "batchableShare",
] as const satisfies readonly InferableField[];

const MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  thousand: 1_000,
  m: 1_000_000,
  mn: 1_000_000,
  million: 1_000_000,
  "%": 0.01,
  percent: 0.01,
};

function roundShare(value: number): number {
  return Math.round(value * 100) / 100;
}

export function numbersIn(text: string): number[] {
  const pattern = /(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|mn|million|m|%|percent)?(?![a-z])/gi;
  const values: number[] = [];
  for (const match of text.matchAll(pattern)) {
    const base = Number(match[1].replace(/,/g, ""));
    if (!Number.isFinite(base)) continue;
    const suffix = match[2]?.toLowerCase();
    values.push(base);
    if (suffix) values.push(base * MULTIPLIERS[suffix]);
  }
  return values;
}

function appearsIn(values: number[], target: number): boolean {
  return values.some((v) => Math.abs(v - target) <= Math.max(1e-9, Math.abs(target) * 1e-6));
}

function inferredFieldsFor(line: WorkloadLine, stated: InferableField[], description: string): InferableField[] {
  const values = numbersIn(description);
  const verified = new Set(
    stated.filter((field) => {
      const numeric = (NUMERIC_FIELDS as readonly InferableField[]).includes(field);
      return !numeric || appearsIn(values, line[field as (typeof NUMERIC_FIELDS)[number]]);
    }),
  );
  return INFERABLE_FIELDS.filter((field) => !verified.has(field));
}

export function parseIntakeOutput(raw: string, description: string, makeId: (index: number) => string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "invalid_json" };
  }

  const parsed = IntakeOutputSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, reason: "schema_mismatch", detail: parsed.error.issues[0]?.message };
  }
  if (!parsed.data.isWorkloadDescription) {
    return { ok: false, reason: "not_a_workload" };
  }
  if (parsed.data.lines.length === 0) {
    return { ok: false, reason: "no_lines" };
  }

  const lines: ExtractedLine[] = [];
  for (const [index, extracted] of parsed.data.lines.entries()) {
    const model = getModel(extracted.modelId);
    const line = WorkloadLineSchema.safeParse({
      id: makeId(index),
      label: extracted.label.trim().slice(0, 80) || undefined,
      provider: model?.provider,
      modelId: extracted.modelId,
      monthlyRequests: extracted.monthlyRequests,
      avgInputTokens: extracted.avgInputTokens,
      avgOutputTokens: extracted.avgOutputTokens,
      taskType: extracted.taskType,
      qualityRequirement: extracted.qualityRequirement,
      repeatedPrefixShare: roundShare(extracted.repeatedPrefixShare),
      batchableShare: roundShare(extracted.batchableShare),
    });
    if (!line.success) {
      return { ok: false, reason: "schema_mismatch", detail: line.error.issues[0]?.message };
    }
    lines.push({
      line: line.data,
      modelMentioned: extracted.modelMentioned.trim(),
      inferredFields: inferredFieldsFor(line.data, extracted.statedFields, description),
      assumption: extracted.assumption.trim(),
    });
  }

  return { ok: true, lines };
}
