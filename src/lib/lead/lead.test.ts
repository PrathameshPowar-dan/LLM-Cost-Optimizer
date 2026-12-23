import { describe, expect, it, vi } from "vitest";
import { EMAIL_LIMITS } from "@/lib/config";
import { buildLeadEmail } from "./email-content";
import { LEAD_MESSAGES, runLead, type LeadDeps, type ReportSummary } from "./run";

const REPORT_ID = "cmabc123def456ghi789jkl0";
const REPORT: ReportSummary = { id: REPORT_ID, currentMonthly: 4200, optimizedMonthly: 70, annualSavings: 49_560 };
const NOW = new Date("2026-12-23T15:00:00Z");

function request(overrides: Record<string, unknown> = {}) {
  return { reportId: REPORT_ID, email: "  Ana@Example.com ", intent: "report", ...overrides };
}

function deps(overrides: Partial<LeadDeps> = {}) {
  return {
    checkRateLimit: vi.fn(async () => true),
    findReport: vi.fn(async () => REPORT),
    emailsSentTo: vi.fn(async () => 0),
    emailsSentSince: vi.fn(async () => 0),
    saveLead: vi.fn(async () => "lead-1"),
    markEmailSent: vi.fn(async () => {}),
    sendEmail: vi.fn(async () => {}),
    now: () => NOW,
    ...overrides,
  } satisfies LeadDeps;
}

describe("runLead", () => {
  it("saves the lead with a normalised email, sends one email and marks it sent", async () => {
    const d = deps();
    const result = await runLead(request({ companyName: " Acme ", spendBand: "1k_10k" }), d);

    expect(result).toEqual({ ok: true, emailed: true, message: LEAD_MESSAGES.emailed });
    expect(d.saveLead).toHaveBeenCalledWith({
      reportId: REPORT_ID,
      email: "ana@example.com",
      companyName: "Acme",
      role: undefined,
      spendBand: "1k_10k",
      intent: "report",
    });
    expect(d.sendEmail).toHaveBeenCalledWith({ to: "ana@example.com", intent: "report", report: REPORT });
    expect(d.markEmailSent).toHaveBeenCalledWith("lead-1");
  });

  it("rejects invalid emails, unknown intents and malformed report ids before touching the database", async () => {
    const d = deps();
    for (const bad of [request({ email: "not-an-email" }), request({ intent: "spam" }), request({ reportId: "../../etc" }), null]) {
      expect(await runLead(bad, d)).toMatchObject({ ok: false, reason: "invalid_input" });
    }
    expect(d.checkRateLimit).not.toHaveBeenCalled();
  });

  it("silently accepts a filled honeypot without saving or emailing", async () => {
    const d = deps();
    const result = await runLead(request({ website: "http://spam.example" }), d);

    expect(result.ok).toBe(true);
    expect(d.saveLead).not.toHaveBeenCalled();
    expect(d.sendEmail).not.toHaveBeenCalled();
  });

  it("stops rate-limited requests and leads for reports that don't exist", async () => {
    expect(await runLead(request(), deps({ checkRateLimit: vi.fn(async () => false) }))).toMatchObject({
      ok: false,
      reason: "rate_limited",
    });

    const missing = deps({ findReport: vi.fn(async () => null) });
    expect(await runLead(request(), missing)).toMatchObject({ ok: false, reason: "report_not_found" });
    expect(missing.saveLead).not.toHaveBeenCalled();
  });

  it("emails an address at most once a day, so the form can't be used to spam someone", async () => {
    const d = deps({ emailsSentTo: vi.fn(async () => 1) });
    const result = await runLead(request(), d);

    expect(result).toEqual({ ok: true, emailed: false, message: LEAD_MESSAGES.alreadyEmailed });
    expect(d.saveLead).toHaveBeenCalled();
    expect(d.sendEmail).not.toHaveBeenCalled();
    expect(d.emailsSentTo).toHaveBeenCalledWith(
      "ana@example.com",
      new Date(NOW.getTime() - EMAIL_LIMITS.perAddressWindowMs),
    );
  });

  it("stops sending at the daily email cap but still saves the lead", async () => {
    const d = deps({ emailsSentSince: vi.fn(async () => EMAIL_LIMITS.dailyTotal) });
    const result = await runLead(request(), d);

    expect(result).toMatchObject({ ok: true, emailed: false });
    expect(d.sendEmail).not.toHaveBeenCalled();
    expect(d.emailsSentSince).toHaveBeenCalledWith(new Date("2026-12-23T00:00:00Z"));
  });

  it("keeps the lead and reports success without an email when the email provider fails or isn't configured", async () => {
    const reportError = vi.fn();
    const failing = deps({ sendEmail: vi.fn(async () => Promise.reject(new Error("Resend down"))), reportError });
    expect(await runLead(request(), failing)).toEqual({ ok: true, emailed: false, message: LEAD_MESSAGES.saved });
    expect(failing.markEmailSent).not.toHaveBeenCalled();
    expect(reportError).toHaveBeenCalledWith("email", expect.any(Error));

    const unconfigured = deps({ sendEmail: null });
    expect(await runLead(request(), unconfigured)).toEqual({ ok: true, emailed: false, message: LEAD_MESSAGES.saved });
  });

  it("returns a retryable error when the database is unreachable", async () => {
    const result = await runLead(request(), deps({ saveLead: vi.fn(async () => Promise.reject(new Error("db down"))) }));
    expect(result).toMatchObject({ ok: false, reason: "unavailable" });
  });
});

describe("buildLeadEmail", () => {
  it("links to the public report and leaves out the company name", () => {
    const email = buildLeadEmail({ to: "ana@example.com", intent: "consult", report: REPORT }, "https://rightsize.example");

    expect(email.subject).toContain("Meterline");
    expect(email.text).toContain(`https://rightsize.example/r/${REPORT_ID}`);
    expect(email.html).toContain(`href="https://rightsize.example/r/${REPORT_ID}"`);
    expect(email.text).toContain("$49,560");
    expect(email.text).not.toContain("ana@example.com");
  });

  it("writes a different subject for each intent", () => {
    const subjects = (["report", "consult", "price_alert"] as const).map(
      (intent) => buildLeadEmail({ to: "a@b.co", intent, report: REPORT }, "https://x.example").subject,
    );
    expect(new Set(subjects).size).toBe(3);
  });
});
