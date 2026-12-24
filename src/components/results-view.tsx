import type { ReactNode } from "react";
import type { LineResult, WorkloadResult } from "@/lib/engine/types";
import { SAVINGS_THRESHOLDS } from "@/lib/engine/assumptions";
import { formatCount, formatPercent, formatUnitUsd, formatUsd } from "@/lib/format";
import { TASK_TYPE_LABELS, TIER_LABELS } from "@/lib/labels";
import { LeverChart } from "./lever-chart";

interface ResultsViewProps {
  result: WorkloadResult;
  headingId?: string;
  heading?: string;
  headingLevel?: "h1" | "h2";
  verdictAction?: ReactNode;
}

type SectionTag = "h2" | "h3";
type ItemTag = "h3" | "h4";

function StatTile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <p className="text-sm text-slate-600 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
      {note && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{note}</p>}
    </div>
  );
}

function Verdict({ result, action, as: Tag }: { result: WorkloadResult; action?: ReactNode; as: SectionTag }) {
  const { totals, verdict } = result;
  const meterlineExtra = totals.annualSavingsWithMeterline - totals.annualSavings;

  if (verdict === "high") {
    return (
      <section aria-labelledby="verdict-heading" className="rounded-xl bg-blue-700 p-5 text-white shadow-sm sm:p-6">
        <Tag id="verdict-heading" className="text-lg font-semibold">
          You&apos;re leaving real money on the table
        </Tag>
        <p className="mt-2 text-sm text-blue-50">
          Above {formatUsd(SAVINGS_THRESHOLDS.highMonthlyUsd)} a month in savings, a committed-capacity deal is worth a
          conversation. Meterline&apos;s 20% discount on the optimised bill adds another {formatUsd(meterlineExtra)} a
          year on top of the changes above.
        </p>
        {action && <div className="mt-4">{action}</div>}
      </section>
    );
  }

  if (verdict === "low") {
    return (
      <section
        aria-labelledby="verdict-heading"
        className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-6"
      >
        <Tag id="verdict-heading" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Honestly, you&apos;re in good shape
        </Tag>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          The changes above save under {formatUsd(SAVINGS_THRESHOLDS.lowMonthlyUsd)} a month. That&apos;s probably not
          worth an engineer&apos;s afternoon of migration and testing. Prices fall often, so this may change.
        </p>
        {action && <div className="mt-4">{action}</div>}
      </section>
    );
  }

  return null;
}

function perThousand(monthly: number, requests: number): number {
  return requests > 0 ? (monthly / requests) * 1000 : 0;
}

function LineBreakdown({ line, as: Tag }: { line: LineResult; as: ItemTag }) {
  const saving = line.currentMonthly - line.optimizedMonthly;
  const { volume } = line;
  const title = line.label || `${TASK_TYPE_LABELS[line.taskType]} on ${line.currentModelName}`;

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Tag className="font-semibold text-slate-900 dark:text-slate-100">{title}</Tag>
        <p className="text-sm text-slate-700 dark:text-slate-300">
          {formatUsd(line.currentMonthly)} → <span className="font-semibold">{formatUsd(line.optimizedMonthly)}</span>
          /mo
          {saving > 0 && (
            <span className="ml-2 text-slate-500 dark:text-slate-400">
              ({formatPercent(line.currentMonthly > 0 ? saving / line.currentMonthly : 0)} less)
            </span>
          )}
        </p>
      </div>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        {formatCount(volume.monthlyRequests)} requests/mo · {formatCount(volume.avgInputTokens)} input +{" "}
        {formatCount(volume.avgOutputTokens)} output tokens · {formatPercent(volume.repeatedPrefixShare)} repeated prefix ·{" "}
        {formatPercent(volume.batchableShare)} can wait for batch
      </p>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{line.reason}</p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Per 1,000 requests: {formatUnitUsd(perThousand(line.currentMonthly, volume.monthlyRequests))} →{" "}
        <span className="font-medium text-slate-800 dark:text-slate-200">
          {formatUnitUsd(perThousand(line.optimizedMonthly, volume.monthlyRequests))}
        </span>
      </p>
      {line.routing && (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Routing: about {formatPercent(line.routing.share)} of requests go to {line.routing.displayName}.
        </p>
      )}

      <div className="mt-4">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Top model options for {title}</caption>
          <thead className="text-slate-500 dark:text-slate-400">
            <tr>
              <th scope="col" className="pb-2 pr-3 font-medium">Option</th>
              <th scope="col" className="pb-2 pr-3 font-medium">Tier</th>
              <th scope="col" className="pb-2 text-right font-medium">
                Monthly cost<span className="sr-only"> after caching and batch</span>
              </th>
            </tr>
          </thead>
          <tbody className="text-slate-800 dark:text-slate-200">
            {line.options.map((option) => (
              <tr key={option.modelId} className="border-t border-slate-100 align-top dark:border-slate-800">
                <th scope="row" className="py-2 pr-3 font-medium">
                  {option.displayName}
                  {option.modelId === line.recommendedModelId && (
                    <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-medium text-blue-900 dark:bg-blue-900/60 dark:text-blue-100">
                      Pick
                    </span>
                  )}
                  {option.isCurrent && (
                    <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Current
                    </span>
                  )}
                  <span className="mt-0.5 block text-xs font-normal text-slate-600 dark:text-slate-400">
                    {option.tradeOff}
                  </span>
                </th>
                <td className="py-2 pr-3">{TIER_LABELS[option.tier]}</td>
                <td className="py-2 text-right tabular-nums">{formatUsd(option.optimizedMonthlyCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export function ResultsView({
  result,
  headingId = "results-heading",
  heading = "Your savings",
  headingLevel: Heading = "h2",
  verdictAction,
}: ResultsViewProps) {
  const { totals } = result;
  const SectionHeading: SectionTag = Heading === "h1" ? "h2" : "h3";
  const itemTag: ItemTag = Heading === "h1" ? "h3" : "h4";
  const savingShare = totals.currentMonthly > 0 ? totals.monthlySavings / totals.currentMonthly : 0;

  return (
    <div className="space-y-6">
      <div>
        <Heading id={headingId} tabIndex={-1} className="text-2xl font-semibold text-slate-900 outline-none dark:text-slate-100">
          {heading}
        </Heading>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Estimated annual savings</p>
        <p className="text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {formatUsd(totals.annualSavings)}
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {formatPercent(savingShare)} off your current bill, before any Meterline discount.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile label="Current monthly spend" value={formatUsd(totals.currentMonthly)} />
        <StatTile label="Optimised monthly spend" value={formatUsd(totals.optimizedMonthly)} />
        <StatTile
          label="With Meterline commitment"
          value={formatUsd(totals.withMeterlineMonthly)}
          note={`${formatUsd(totals.annualSavingsWithMeterline)} a year saved in total`}
        />
      </div>

      <Verdict result={result} action={verdictAction} as={SectionHeading} />

      <LeverChart levers={totals.levers} headingAs={SectionHeading} />

      <section aria-labelledby="breakdown-heading" className="space-y-3">
        <SectionHeading id="breakdown-heading" className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Line by line
        </SectionHeading>
        {result.lines.map((line) => (
          <LineBreakdown key={line.lineId} line={line} as={itemTag} />
        ))}
      </section>
    </div>
  );
}
