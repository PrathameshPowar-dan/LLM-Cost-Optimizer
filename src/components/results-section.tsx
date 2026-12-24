"use client";

import { useEffect, useMemo, useRef } from "react";
import { analyzeWorkload } from "@/lib/engine";
import type { Workload } from "@/types/workload";
import { ResultsView } from "./results-view";
import { LEAD_FORM_ID, SharePanel } from "./share-panel";

const RESULTS_HEADING_ID = "results-heading";

const VERDICT_ACTION_LABEL = {
  high: "Get a Meterline quote",
  low: "Tell me when prices drop",
} as const;

interface ResultsSectionProps {
  workload: Workload;
  attempt: number;
}

export function ResultsSection({ workload, attempt }: ResultsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const result = useMemo(() => analyzeWorkload(workload), [workload]);

  useEffect(() => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById(RESULTS_HEADING_ID)?.focus({ preventScroll: true });
  }, [attempt]);

  return (
    <section ref={sectionRef} aria-labelledby={RESULTS_HEADING_ID} className="scroll-mt-6 space-y-6">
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
      <SharePanel workload={workload} verdict={result.verdict} />
    </section>
  );
}
