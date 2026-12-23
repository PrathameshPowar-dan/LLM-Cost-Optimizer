import { ImageResponse } from "next/og";
import { formatPercent, formatUsd } from "@/lib/format";
import { SITE } from "@/lib/site";
import { getPublicReport } from "./store";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT = `${SITE.name} LLM cost report: annual savings and monthly spend before and after`;

export async function renderReportImage(id: string): Promise<ImageResponse> {
  const report = await getPublicReport(id);
  const totals = report?.result.totals;
  const share = totals && totals.currentMonthly > 0 ? totals.monthlySavings / totals.currentMonthly : 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#f8fafc",
          color: "#0f172a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 32 }}>
          <span style={{ fontWeight: 700 }}>{SITE.name}</span>
          <span style={{ color: "#475569", fontSize: 26 }}>LLM cost report</span>
        </div>
        {totals ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, color: "#475569" }}>Estimated annual savings</span>
            <span style={{ fontSize: 136, fontWeight: 700, letterSpacing: -4, lineHeight: 1.05 }}>
              {formatUsd(totals.annualSavings)}
            </span>
            <span style={{ fontSize: 36, color: "#334155", marginTop: 12 }}>
              {`${formatUsd(totals.currentMonthly)} → ${formatUsd(totals.optimizedMonthly)} a month · ${formatPercent(share)} less`}
            </span>
          </div>
        ) : (
          <span style={{ fontSize: 64, fontWeight: 700 }}>{SITE.tagline}</span>
        )}
        <div style={{ display: "flex", height: 12, width: "100%", borderRadius: 6, background: "#e2e8f0" }}>
          <div style={{ width: `${Math.round(share * 100)}%`, height: "100%", borderRadius: 6, background: "#257de0" }} />
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
