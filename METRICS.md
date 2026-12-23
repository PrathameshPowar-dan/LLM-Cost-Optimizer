# Metrics

What tells us Rightsize is working, how each number is measured, and what we'd do if it moves. Some metrics can be queried from Postgres today. The others need page-view analytics, which aren't installed yet (see "Gaps").

## North star: qualified conversations per week

**Definition:** leads with intent `consult` whose report shows more than $1,000 a month in savings.

**Why:** it's the one number that connects the tool to Meterline's revenue ([UNIT_ECONOMICS.md](UNIT_ECONOMICS.md)). Visitors and calculations are inputs. A report email to someone saving $30 a month is goodwill, not pipeline.

```sql
SELECT date_trunc('week', l."createdAt") AS week, count(*) AS qualified
FROM "Lead" l JOIN "Report" r ON r.id = l."reportId"
WHERE l.intent = 'consult' AND r."totalMonthlySavings" > 1000
GROUP BY 1 ORDER BY 1;
```

## Funnel

| Step | Metric | Measured by | Today |
|---|---|---|---|
| 1. Arrive | Landing page views | Page analytics | Gap |
| 2. Describe | Intake calls per day, success rate | `DailyUsage.requestCount`; server logs for failure reasons | Partly |
| 3. Calculate | Calculations | Client event | Gap |
| 4. Save / share | Reports created | `count(*) FROM "Report"` | ✓ |
| 5. Leave an email | Leads by intent; leads ÷ reports | `"Lead"` grouped by `intent` | ✓ |
| 6. Get the email | Email delivery rate | `emailSent` ÷ leads, and Resend's dashboard for bounces | ✓ |
| 7. Talk to Meterline | Qualified conversations (north star) | Query above | ✓ |

```sql
-- Leads by intent and email delivery, last 7 days
SELECT intent, count(*) AS leads, avg("emailSent"::int) AS email_rate
FROM "Lead" WHERE "createdAt" > now() - interval '7 days'
GROUP BY intent;

-- Verdict mix of saved reports: are we reaching teams with real savings?
SELECT CASE WHEN "totalMonthlySavings" > 1000 THEN 'high'
            WHEN "totalMonthlySavings" < 50 THEN 'low' ELSE 'moderate' END AS verdict,
       count(*)
FROM "Report" GROUP BY 1;
```

## Growth loop: shared reports

Every `/r/[id]` link carries a preview card showing the savings figure. A share is a free ad aimed at people with the same problem.

| Metric | Definition | Target to watch |
|---|---|---|
| Share rate | Reports created through "Copy share link" ÷ calculations | Rising after copy or placement changes |
| Share page views per report | Views of `/r/[id]` ÷ reports | > 2 means links are actually opened |
| Loop conversion | Calculations from visitors who arrived on a `/r/` page ÷ `/r/` views | Above 1 viral coefficient is unlikely. Even 0.2 lowers acquisition cost. |

These need page analytics and a referrer field (gap).

## Guardrails

Numbers that must not get worse while we grow the ones above.

| Guardrail | Threshold | Measured by |
|---|---|---|
| LLM spend | < $4.50/day (hard cap), alert at $3 | `SELECT "totalSpendUsd" FROM "DailyUsage" WHERE date = current_date` |
| Intake fallback rate | Alert if more than 15% of calls end in `timeout`, `invalid_output` or `ai_unavailable` | `[intake]` server logs |
| Intake p95 latency | < 6 s | Vercel function logs |
| Lead spam | Bots that get past the honeypot: watch for bursts of leads per report or per email domain | `"Lead"` grouped by `reportId` and email domain |
| Email reputation | Bounce rate < 2% | Resend dashboard |
| Lighthouse (mobile) | Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90 | Lighthouse run per release |
| Honesty | Share of reports with a "low" verdict should not fall to 0% | Verdict-mix query. If every report shows big savings, check the engine for over-claiming. |

## What we'd change based on the numbers

| Signal | Likely cause | First thing to try |
|---|---|---|
| Many intake calls, few calculations | Extraction is wrong or confusing | Read failed descriptions (not stored today; add opt-in logging) and update the prompt |
| Many calculations, few leads | The email ask comes too late or offers too little | Test "email me the report" above the fold of results |
| Many consult leads, few real conversations | Savings are inflated or leads are unqualified | Check the verdict thresholds and the spend-band answers |
| High share rate, low loop conversion | The preview card or shared page doesn't pull people in | Test the OG card copy and the "Check my numbers" call to action |

## Gaps

- **Page analytics.** No page-view or event tracking is installed. Plan: Vercel Web Analytics (cookie-free, one small first-party script), with custom events for `calculate`, `share_copied`, `lead_submitted` and the `/r/` referrer.
- **Intake failure counts** are only in logs. A `reason` counter in `DailyUsage` would make the fallback rate queryable.
