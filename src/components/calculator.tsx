"use client";

import { useMemo, useRef, useState } from "react";
import { MAX_WORKLOAD_LINES } from "@/lib/config";
import { analyzeWorkload } from "@/lib/engine";
import { useFormState } from "@/lib/form-store";
import type { ExtractedLine } from "@/lib/intake/fields";
import {
  DEFAULT_FORM_STATE,
  FIELD_FOR_INPUT,
  fromExtracted,
  newLine,
  toWorkload,
  type FormLine,
} from "@/lib/workload-form";
import { IntakeBox } from "./intake-box";
import { LineEditor } from "./line-editor";
import { ResultsView } from "./results-view";
import { LEAD_FORM_ID, SharePanel } from "./share-panel";

const RESULTS_HEADING_ID = "results-heading";

const VERDICT_ACTION_LABEL = {
  high: "Get a Meterline quote",
  low: "Tell me when prices drop",
} as const;

function nextLineId(lines: FormLine[]): string {
  const used = new Set(lines.map((l) => l.id));
  let n = lines.length + 1;
  while (used.has(`line-${n}`)) n += 1;
  return `line-${n}`;
}

export function Calculator() {
  const [form, updateForm] = useFormState();
  const [submitted, setSubmitted] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);

  const outcome = useMemo(() => toWorkload(form), [form]);
  const result = useMemo(() => (outcome.ok ? analyzeWorkload(outcome.workload) : null), [outcome]);
  const errors = submitted && !outcome.ok ? outcome.errors : {};

  function changeField(id: string, field: keyof typeof FIELD_FOR_INPUT | "label", value: string) {
    updateForm((state) => ({
      ...state,
      lines: state.lines.map((line) => {
        if (line.id !== id) return line;
        const inferredField = field === "label" ? null : FIELD_FOR_INPUT[field];
        return {
          ...line,
          [field]: value,
          inferred: inferredField ? line.inferred.filter((f) => f !== inferredField) : line.inferred,
        };
      }),
    }));
  }

  function addLine() {
    updateForm((state) =>
      state.lines.length >= MAX_WORKLOAD_LINES
        ? state
        : { ...state, lines: [...state.lines, newLine(nextLineId(state.lines))] },
    );
  }

  function removeLine(id: string) {
    updateForm((state) =>
      state.lines.length <= 1 ? state : { ...state, lines: state.lines.filter((l) => l.id !== id) },
    );
  }

  function applyExtracted(lines: ExtractedLine[]) {
    updateForm(() => fromExtracted(lines));
    setSubmitted(false);
  }

  function reset() {
    updateForm(() => DEFAULT_FORM_STATE);
    setSubmitted(false);
  }

  function calculate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!outcome.ok) return;
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById(RESULTS_HEADING_ID)?.focus({ preventScroll: true });
    });
  }

  const errorCount = Object.values(errors).reduce((sum, e) => sum + Object.keys(e).length, 0);

  return (
    <div className="space-y-10">
      <IntakeBox onExtracted={applyExtracted} />

      <form onSubmit={calculate} noValidate aria-labelledby="workload-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="workload-heading" className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Your workload
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              One line per use case. Saved in this browser, so you can come back to it.
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Start over
          </button>
        </div>

        {form.lines.map((line, index) => (
          <LineEditor
            key={line.id}
            line={line}
            index={index}
            errors={errors[line.id]}
            canRemove={form.lines.length > 1}
            onChange={changeField}
            onRemove={removeLine}
          />
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={addLine}
            disabled={form.lines.length >= MAX_WORKLOAD_LINES}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Add a line
          </button>
          <button
            type="submit"
            className="rounded-md bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            Calculate savings
          </button>
          <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">
            {errorCount > 0 && `Fix ${errorCount} field${errorCount === 1 ? "" : "s"} above to see your savings.`}
          </p>
        </div>
      </form>

      {submitted && result && outcome.ok && (
        <section ref={resultsRef} aria-labelledby={RESULTS_HEADING_ID} className="scroll-mt-6 space-y-6">
          <ResultsView
            result={result}
            headingId={RESULTS_HEADING_ID}
            verdictAction={
              result.verdict !== "moderate" && (
                <a
                  href={`#${LEAD_FORM_ID}`}
                  className={`inline-block rounded-md px-4 py-2 text-sm font-semibold shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                    result.verdict === "high"
                      ? "bg-white text-blue-800 hover:bg-blue-50 focus-visible:ring-white focus-visible:ring-offset-blue-700"
                      : "bg-blue-700 text-white hover:bg-blue-800 focus-visible:ring-blue-600"
                  }`}
                >
                  {VERDICT_ACTION_LABEL[result.verdict]}
                </a>
              )
            }
          />
          <SharePanel workload={outcome.workload} verdict={result.verdict} />
        </section>
      )}
    </div>
  );
}
