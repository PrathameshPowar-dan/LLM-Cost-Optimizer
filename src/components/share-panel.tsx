"use client";

import { useState } from "react";
import type { SavingsVerdict } from "@/lib/engine/types";
import { SPEND_BAND_LABELS, SPEND_BANDS, type LeadIntent, type LeadResponse } from "@/lib/lead/schema";
import { reportPath } from "@/lib/report/id";
import type { Workload } from "@/types/workload";

export const LEAD_FORM_ID = "get-report";

type CreateReportResponse = { ok: true; id: string } | { ok: false; message: string };
type Status = { state: "idle" | "busy" | "done" | "error"; message: string };

const NETWORK_ERROR = "We couldn't reach the server. Check your connection and try again.";

const COPY: Record<SavingsVerdict, { intent: LeadIntent; heading: string; body: string; button: string }> = {
  high: {
    intent: "consult",
    heading: "Talk to Meterline about committed pricing",
    body: "We'll email you this report and Meterline's team will follow up about the 20% committed-capacity discount.",
    button: "Email me the report",
  },
  moderate: {
    intent: "report",
    heading: "Email me this report",
    body: "Get a link to this report to share with your team. We don't add you to a newsletter.",
    button: "Email me the report",
  },
  low: {
    intent: "price_alert",
    heading: "Tell me when prices drop",
    body: "We'll email you when list prices change enough to make a switch worth it for this workload.",
    button: "Notify me",
  },
};

const inputClass =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100";

interface SharePanelProps {
  workload: Workload;
  verdict: SavingsVerdict;
}

export function SharePanel({ workload, verdict }: SharePanelProps) {
  const workloadKey = JSON.stringify(workload);
  const [saved, setSaved] = useState<{ key: string; id: string } | null>(null);
  const [share, setShare] = useState<Status>({ state: "idle", message: "" });
  const [lead, setLead] = useState<Status>({ state: "idle", message: "" });
  const reportId = saved?.key === workloadKey ? saved.id : null;
  const shareUrl = reportId && typeof window !== "undefined" ? `${window.location.origin}${reportPath(reportId)}` : null;
  const copy = COPY[verdict];

  async function ensureReport(): Promise<string> {
    if (reportId) return reportId;
    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workload }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as CreateReportResponse | null;
    if (!data) throw new Error(NETWORK_ERROR);
    if (!data.ok) throw new Error(data.message);
    setSaved({ key: workloadKey, id: data.id });
    return data.id;
  }

  async function copyLink() {
    setShare({ state: "busy", message: "" });
    try {
      const id = await ensureReport();
      const url = `${window.location.origin}${reportPath(id)}`;
      const copied = await navigator.clipboard?.writeText(url).then(
        () => true,
        () => false,
      );
      setShare({ state: "done", message: copied ? "Link copied." : "Here's your link:" });
    } catch (error) {
      setShare({ state: "error", message: error instanceof Error ? error.message : NETWORK_ERROR });
    }
  }

  async function submitLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lead.state === "busy") return;
    const form = new FormData(event.currentTarget);
    setLead({ state: "busy", message: "" });
    try {
      const id = await ensureReport();
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: id,
          intent: copy.intent,
          email: form.get("email"),
          companyName: form.get("companyName"),
          role: form.get("role"),
          spendBand: form.get("spendBand") || undefined,
          website: form.get("website"),
        }),
      }).catch(() => null);
      const data = (await res?.json().catch(() => null)) as LeadResponse | null;
      if (!data) throw new Error(NETWORK_ERROR);
      setLead({ state: data.ok ? "done" : "error", message: data.message });
    } catch (error) {
      setLead({ state: "error", message: error instanceof Error ? error.message : NETWORK_ERROR });
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <section
        id={LEAD_FORM_ID}
        aria-labelledby="lead-heading"
        className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-6 lg:col-span-3"
      >
        <h3 id="lead-heading" className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {copy.heading}
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{copy.body}</p>

        {lead.state === "done" ? (
          <p role="status" className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100">
            <span aria-hidden="true">✓ </span>
            {lead.message}
          </p>
        ) : (
          <form onSubmit={submitLead} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="lead-email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Work email
              </label>
              <input id="lead-email" name="email" type="email" required maxLength={254} autoComplete="email" className={inputClass} />
            </div>
            <div>
              <label htmlFor="lead-company" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Company <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
              </label>
              <input id="lead-company" name="companyName" type="text" maxLength={120} autoComplete="organization" className={inputClass} />
            </div>
            <div>
              <label htmlFor="lead-role" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Role <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
              </label>
              <input id="lead-role" name="role" type="text" maxLength={80} autoComplete="organization-title" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lead-spend" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Total monthly LLM spend <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
              </label>
              <select id="lead-spend" name="spendBand" defaultValue="" className={inputClass}>
                <option value="">Prefer not to say</option>
                {SPEND_BANDS.map((band) => (
                  <option key={band} value={band}>
                    {SPEND_BAND_LABELS[band]}
                  </option>
                ))}
              </select>
            </div>
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="lead-website">Website</label>
              <input id="lead-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={lead.state === "busy"}
                className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60 dark:focus-visible:ring-offset-slate-900"
              >
                {lead.state === "busy" ? "Sending…" : copy.button}
              </button>
              <p className="text-xs text-slate-500 dark:text-slate-400">The shared report never shows your email or company.</p>
            </div>
            <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400 sm:col-span-2">
              {lead.state === "error" ? lead.message : ""}
            </p>
          </form>
        )}
      </section>

      <section
        aria-labelledby="share-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-6 lg:col-span-2"
      >
        <h3 id="share-heading" className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Share without signing up
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Get a public link to these results. The line names you typed are left out.
        </p>
        <button
          type="button"
          onClick={copyLink}
          disabled={share.state === "busy"}
          className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {share.state === "busy" ? "Saving…" : "Copy share link"}
        </button>
        <div aria-live="polite" className="mt-3 text-sm">
          {share.state === "error" && <p className="font-medium text-red-700 dark:text-red-400">{share.message}</p>}
          {share.state === "done" && shareUrl && (
            <p className="text-slate-700 dark:text-slate-300">
              {share.message}{" "}
              <a href={shareUrl} className="break-all font-medium text-blue-700 underline dark:text-blue-400">
                {shareUrl}
              </a>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
