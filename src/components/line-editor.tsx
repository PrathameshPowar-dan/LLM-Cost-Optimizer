"use client";

import { MODELS, PROVIDER_INFO } from "@/data/models";
import { QUALITY_LABELS, TASK_TYPE_LABELS } from "@/lib/labels";
import { FIELD_FOR_INPUT, type FormLine, type LineErrors, type NumericInput } from "@/lib/workload-form";
import { PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES } from "@/types/workload";

type EditableField = keyof typeof FIELD_FOR_INPUT | "label";

interface LineEditorProps {
  line: FormLine;
  index: number;
  errors?: LineErrors;
  canRemove: boolean;
  onChange: (id: string, field: EditableField, value: string) => void;
  onRemove: (id: string) => void;
}

const NUMERIC_FIELDS: { field: NumericInput; label: string; hint: string; suffix?: string }[] = [
  { field: "monthlyRequests", label: "Requests per month", hint: "API calls, not conversations" },
  { field: "avgInputTokens", label: "Avg input tokens", hint: "System prompt + context + user text" },
  { field: "avgOutputTokens", label: "Avg output tokens", hint: "Per response" },
  { field: "prefixPercent", label: "Repeated prefix", hint: "Share of input that is identical across calls", suffix: "%" },
  { field: "batchPercent", label: "Can wait for batch", hint: "Share of calls that can take up to 24h", suffix: "%" },
];

const inputClass =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100";
const inferredClass = "border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-amber-950/40";

function InferredBadge() {
  return (
    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-900 dark:bg-amber-900/60 dark:text-amber-100">
      AI guess
    </span>
  );
}

export function LineEditor({ line, index, errors, canRemove, onChange, onRemove }: LineEditorProps) {
  const prefix = `line-${line.id}`;
  const isInferred = (field: keyof typeof FIELD_FOR_INPUT) => line.inferred.includes(FIELD_FOR_INPUT[field]);
  const fieldClass = (field: keyof typeof FIELD_FOR_INPUT) =>
    `${inputClass} ${isInferred(field) ? inferredClass : ""}`;

  return (
    <fieldset className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-5">
      <legend className="sr-only">Workload line {index + 1}</legend>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={`${prefix}-label`} className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Line {index + 1} name <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
          </label>
          <input
            id={`${prefix}-label`}
            type="text"
            maxLength={80}
            value={line.label}
            placeholder="e.g. Support chatbot"
            onChange={(e) => onChange(line.id, "label", e.target.value)}
            className={inputClass}
          />
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(line.id)}
            className="mt-6 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={`Remove line ${index + 1}`}
          >
            Remove
          </button>
        )}
      </div>

      {line.inferred.length > 0 && (
        <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          <span className="font-medium">Fields marked “AI guess” were not in your description.</span>{" "}
          {line.assumption && <>Parser&apos;s note: {line.assumption} </>}
          {line.modelMentioned && <>You mentioned “{line.modelMentioned}”. </>}
          Check them, then edit any that are wrong.
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor={`${prefix}-model`} className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Current model{isInferred("modelId") && <InferredBadge />}
          </label>
          <select
            id={`${prefix}-model`}
            value={line.modelId}
            onChange={(e) => onChange(line.id, "modelId", e.target.value)}
            className={fieldClass("modelId")}
            aria-invalid={Boolean(errors?.modelId)}
          >
            {PROVIDERS.map((provider) => (
              <optgroup key={provider} label={PROVIDER_INFO[provider].displayName}>
                {MODELS.filter((m) => m.provider === provider).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.displayName}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-task`} className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Task type{isInferred("taskType") && <InferredBadge />}
          </label>
          <select
            id={`${prefix}-task`}
            value={line.taskType}
            onChange={(e) => onChange(line.id, "taskType", e.target.value)}
            className={fieldClass("taskType")}
          >
            {TASK_TYPES.map((task) => (
              <option key={task} value={task}>
                {TASK_TYPE_LABELS[task]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-quality`} className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Quality bar{isInferred("qualityRequirement") && <InferredBadge />}
          </label>
          <select
            id={`${prefix}-quality`}
            value={line.qualityRequirement}
            onChange={(e) => onChange(line.id, "qualityRequirement", e.target.value)}
            className={fieldClass("qualityRequirement")}
          >
            {QUALITY_REQUIREMENTS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        </div>

        {NUMERIC_FIELDS.map(({ field, label, hint, suffix }) => {
          const id = `${prefix}-${field}`;
          const error = errors?.[field];
          return (
            <div key={field}>
              <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {label}
                {isInferred(field) && <InferredBadge />}
              </label>
              <div className="relative">
                <input
                  id={id}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={line[field]}
                  onChange={(e) => onChange(line.id, field, e.target.value)}
                  className={`${fieldClass(field)} ${suffix ? "pr-8" : ""} ${error ? "border-red-600 dark:border-red-400" : ""}`}
                  aria-invalid={Boolean(error)}
                  aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
                />
                {suffix && (
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500 dark:text-slate-400">
                    {suffix}
                  </span>
                )}
              </div>
              <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {hint}
              </p>
              {error && (
                <p id={`${id}-error`} className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                  {error}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
