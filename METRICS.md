# Metrics

Rightsize is a lead-generation tool that most people use once or twice a year: when a bill jumps, or before a launch. Daily or weekly actives would measure the wrong thing. What matters is whether a visit ends with Meterline in a conversation worth having.

## North Star: qualified consult requests per week

**Definition:** leads with intent `consult` whose saved report shows more than $1,000 a month in savings.

**Why:** it's the one number that links the free tool to Meterline's revenue ([UNIT_ECONOMICS.md](UNIT_ECONOMICS.md)). It also can't be gamed by vanity traffic. A thousand hobbyists saving $20 a month add nothing to it, and the honest "you're in good shape" verdict doesn't hurt it.

```sql
SELECT date_trunc('week', l."createdAt") AS week, count(*)
FROM "Lead" l JOIN "Report" r ON r.id = l."reportId"
WHERE l.intent = 'consult' AND r."totalMonthlySavings" > 1000
GROUP BY 1 ORDER BY 1;
```

## Three input metrics

1. **Completed calculations from qualified visitors.** Calculations where current spend is above $1,000 a month. This measures whether GTM reaches the right people, not just many people.
2. **Share rate.** Reports shared ÷ calculations. A share carries the report to the budget owner. Our interviews found the builder often isn't the one who pays ("My senior developer handles that"), so this is how a builder's visit becomes a buyer's lead.
3. **Results-to-email rate on high-savings reports.** Consult leads ÷ high-savings calculations. This measures whether the numbers are believable enough that someone with a big bill hands over an email.

## What to instrument first

Reports and leads are already in Postgres. The missing piece is the top of the funnel. First, add cookie-free analytics (Vercel Web Analytics) with four events:

- `calculate`, with the current-spend band;
- `share_copied`;
- `lead_submitted`, with the intent;
- a `/r/` page view that records the referrer.

The last one is what tells us whether shared links bring new people in. A close second is a failure-reason counter on the plain-English parser. If extraction quietly fails, people leave before they reach the results, and today those failures only appear in logs.

## What would make us change direction

- **Fewer than 10% of calculations show over $1,000 a month in current spend after 500 calculations.** We're reaching hobbyists, as our first three interviews did. Shift effort from Reddit and HN to Meterline's gateway trials and founder communities.
- **Over 40% of high-savings reports, but under 1% of them become consult requests.** People believe the savings but don't see why they need Meterline. Test an implementation offer (a migration checklist or a quality spot-check) instead of a pricing call.
- **Shared reports average under one view each.** The growth loop isn't working. Rework the preview card and the shared page's call to action before spending more on launch posts.
