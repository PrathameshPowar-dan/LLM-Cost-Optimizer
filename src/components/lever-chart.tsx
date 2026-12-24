import { LEVER_ORDER, type LeverSavings } from "@/lib/engine/types";
import { formatPercent, formatUsd } from "@/lib/format";
import { LEVER_LABELS } from "@/lib/labels";

interface LeverChartProps {
  levers: LeverSavings;
  headingAs?: "h2" | "h3";
}

const BAR_MAX_WIDTH = 78;

export function LeverChart({ levers, headingAs: Heading = "h3" }: LeverChartProps) {
  const total = LEVER_ORDER.reduce((sum, key) => sum + levers[key], 0);
  const max = Math.max(...LEVER_ORDER.map((key) => levers[key]), 0);

  return (
    <figure className="viz-root rounded-xl border border-slate-200 bg-[var(--viz-surface)] p-5 dark:border-slate-700 sm:p-6">
      <figcaption>
        <Heading className="text-base font-semibold text-[var(--viz-ink)]">Where the savings come from</Heading>
        <p className="mt-1 text-sm text-[var(--viz-ink-2)]">
          Monthly savings per lever, applied in this order so nothing is counted twice.
        </p>
      </figcaption>

      <ul className="mt-5 space-y-4">
        {LEVER_ORDER.map((key) => {
          const value = levers[key];
          const width = max > 0 ? (value / max) * BAR_MAX_WIDTH : 0;
          const share = total > 0 ? value / total : 0;
          const { name, detail } = LEVER_LABELS[key];
          return (
            <li
              key={key}
              tabIndex={0}
              aria-label={`${name}: ${formatUsd(value)} a month, ${formatPercent(share)} of total savings. ${detail}.`}
              className="group relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <p className="text-sm font-medium text-[var(--viz-ink)]">{name}</p>
              <div className="mt-1.5 flex h-6 items-center gap-2" aria-hidden="true">
                {value > 0 ? (
                  <span
                    className="h-full rounded-r-[4px] bg-[var(--viz-bar)] transition-[filter] group-hover:brightness-110 group-focus-visible:brightness-110"
                    style={{ width: `max(${width}%, 2px)` }}
                  />
                ) : (
                  <span className="h-full w-px bg-[var(--viz-axis)]" />
                )}
                <span className="whitespace-nowrap text-sm tabular-nums text-[var(--viz-ink)]">
                  {formatUsd(value)}
                </span>
              </div>
              <div
                role="presentation"
                className="pointer-events-none absolute left-0 top-full z-10 mt-1 hidden w-max max-w-[18rem] rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg group-hover:block group-focus-visible:block dark:border-slate-600 dark:bg-slate-800"
              >
                <p className="text-sm font-semibold tabular-nums text-[var(--viz-ink)]">
                  {formatUsd(value)}/mo · {formatPercent(share)}
                </p>
                <p className="mt-0.5 text-[var(--viz-ink-2)]">{detail}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <details className="mt-5 text-sm">
        <summary className="cursor-pointer text-[var(--viz-ink-2)] hover:text-[var(--viz-ink)]">Show as a table</summary>
        <table className="mt-3 w-full text-left tabular-nums">
          <thead className="text-[var(--viz-ink-2)]">
            <tr>
              <th scope="col" className="py-1 font-medium">Lever</th>
              <th scope="col" className="py-1 text-right font-medium">Monthly saving</th>
              <th scope="col" className="py-1 text-right font-medium">Share</th>
            </tr>
          </thead>
          <tbody className="text-[var(--viz-ink)]">
            {LEVER_ORDER.map((key) => (
              <tr key={key} className="border-t border-[var(--viz-grid)]">
                <th scope="row" className="py-1 font-normal">{LEVER_LABELS[key].name}</th>
                <td className="py-1 text-right">{formatUsd(levers[key])}</td>
                <td className="py-1 text-right">{formatPercent(total > 0 ? levers[key] / total : 0)}</td>
              </tr>
            ))}
            <tr className="border-t border-[var(--viz-axis)] font-semibold">
              <th scope="row" className="py-1">Total</th>
              <td className="py-1 text-right">{formatUsd(total)}</td>
              <td className="py-1 text-right">{total > 0 ? "100%" : "0%"}</td>
            </tr>
          </tbody>
        </table>
      </details>
    </figure>
  );
}
