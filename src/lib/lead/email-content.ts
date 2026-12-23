import { formatUsd } from "@/lib/format";
import { reportPath } from "@/lib/report/id";
import { SITE } from "@/lib/site";
import type { LeadEmail } from "./run";

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function buildLeadEmail({ intent, report }: LeadEmail, baseUrl: string): EmailContent {
  const url = `${baseUrl}${reportPath(report.id)}`;
  const savings = formatUsd(report.annualSavings);
  const monthly = `${formatUsd(report.currentMonthly)} → ${formatUsd(report.optimizedMonthly)} a month`;

  const intro: Record<LeadEmail["intent"], { subject: string; lead: string; next: string }> = {
    report: {
      subject: `Your ${SITE.name} report: ${savings} a year in savings`,
      lead: `Here's the LLM cost report you asked for. We found ${savings} a year in savings (${monthly}).`,
      next: "The link is public but unlisted, and it doesn't include your email or company name, so you can share it with your team.",
    },
    consult: {
      subject: `Your ${SITE.name} report and next steps with Meterline`,
      lead: `Thanks for asking about Meterline's committed-capacity pricing. Your report shows ${savings} a year in savings before any Meterline discount (${monthly}).`,
      next: "Meterline's team will reply to this email to talk through the numbers. If you'd rather not hear from us, reply and say so.",
    },
    price_alert: {
      subject: `You're on the ${SITE.name} price-drop list`,
      lead: `We'll email you when list prices change enough to make a switch worth it for your workload. Today the saving is ${savings} a year (${monthly}).`,
      next: "We only email when your numbers change meaningfully. Reply \"stop\" at any time.",
    },
  };

  const { subject, lead, next } = intro[intent];
  const text = [lead, "", `View the report: ${url}`, "", next, "", `— ${SITE.name}, by Meterline`].join("\n");
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.5;color:#0f172a;max-width:560px">
<p>${escapeHtml(lead)}</p>
<p><a href="${escapeHtml(url)}" style="display:inline-block;background:#1d4ed8;color:#ffffff;padding:10px 16px;border-radius:6px;text-decoration:none;font-weight:600">View your report</a></p>
<p style="color:#475569">${escapeHtml(next)}</p>
<p style="color:#64748b">— ${escapeHtml(SITE.name)}, by Meterline</p>
</div>`;

  return { subject, text, html };
}
