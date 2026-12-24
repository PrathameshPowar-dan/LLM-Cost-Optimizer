# Tests

All tests use [Vitest](https://vitest.dev) and run in CI on every push to `main` ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

## How to run

```bash
npm install
npm test            # run all tests once
npx vitest          # watch mode
npx vitest run src/lib/engine   # cost engine only
npx vitest run src/lib/intake   # intake parser and guards only
npx vitest run src/lib/lead src/lib/report   # lead capture, emails and shared reports
```

The tests need no environment variables, database or network access. The Gemini call, rate limiter, spend cap, database writes and Resend are passed in as fakes.

## Cost engine — [src/lib/engine/engine.test.ts](src/lib/engine/engine.test.ts)

| # | Test | What it proves |
|---|---|---|
| 1 | computes current monthly cost from list prices | 10,000 requests × (1,000 input × $4 + 500 output × $20) / 1M = $140, exactly. |
| 2 | keeps frontier lines on a frontier model and routes only the assumed easy share | A "must stay frontier" chat line moves to the cheapest frontier model, and only the stated 30% easy share is routed to a strong-tier model. Each lever's dollar value is checked against a hand calculation. |
| 3 | downgrades a good-enough classification job to the cheapest strong-tier model | A "good enough" line is downgraded, the top 3 options are ranked by optimised cost, and no option is below the required tier. |
| 4 | derives tiers from the benchmark index with a lower bar for easy tasks | Tier rule from MODEL_TIERS.md: Luna (index 24) is basic for chat but strong for classification; unscored models stay basic. |
| 5 | **applies caching to the target model only, so levers are not double-counted** | The four levers sum exactly to current minus optimised cost. Caching savings equal the *recommended* model's caching savings (hand-checked at $24.0192), and are smaller than the savings caching would give on the model being replaced. |
| 6 | charges cache writes once per cache window and reads for the rest | The caching formula: one write per 5-minute window, cache-read price for every other request. |
| 7 | skips caching when the repeated prefix is below the minimum cacheable size | A 500-token prefix (below 1,024) gets no caching discount. |
| 8 | stacks batch on cache where the provider allows it and picks the cheaper one where it does not | Anthropic: batch halves the cached cost. Groq: batch doesn't stack with caching, so batched traffic pays the cheaper of cached or half-price uncached ($76.65). |
| 9 | applies the Meterline 20% discount last, on the optimised cost | Meterline's 20% is applied to the already-optimised cost, not to list price. |
| 10 | never recommends a more expensive setup and reports an already-efficient line honestly | A line already on the cheapest valid model gets $0 savings, a "low" verdict and an "already the cheapest" reason. Savings are never invented. |
| 11 | uses long-context prices above the provider threshold | Haiku 5.5 switches to its higher price above 100K input tokens. |
| 12 | totals lines, annualises savings and flags high-savings workloads | Workload totals equal the sum of lines, annual savings = monthly × 12, and the verdict is "high" above $1,000/month. |
| 13 | rejects models that are not in the catalog | An unknown model ID throws `UnknownModelError` instead of producing a $0 cost. |
| 14 | carries each line's volumes into the result so shared reports can show them | Requests, token counts, prefix share and batchable share come back on every line result, so a shared report shows the workload behind each number and the cost per 1,000 requests. |

## Model catalog — [src/data/models.test.ts](src/data/models.test.ts)

| # | Test | What it proves |
|---|---|---|
| 15 | has unique model ids | No duplicate IDs in the catalog. |
| 16 | covers every provider with a flagship and a smallest model | All six providers have a flagship and a small model. |
| 17 | has positive prices, sane cache pricing, and a tier for every task type | Every price is positive, cache reads are cheaper than input, batch discounts are between 0 and 1, every task type has a tier, and every model links to its provider's pricing page. |
| 18 | looks up models by id | Catalog lookup works and returns `undefined` for unknown IDs. |

## Workload validation — [src/types/workload.test.ts](src/types/workload.test.ts)

The schema shared by the manual form and the intake parser.

| # | Test | What it proves |
|---|---|---|
| 19 | accepts a valid multi-line workload | A two-line workload passes. |
| 20 | rejects shares outside 0-1 | A repeated-prefix share of 1.2 is rejected. |
| 21 | rejects unknown task types and providers | An invented task type or provider is rejected. |
| 22 | rejects an empty workload and negative volumes | Zero lines or negative request counts are rejected. |

## LLM output validation — [src/lib/intake/intake.test.ts](src/lib/intake/intake.test.ts)

These test `parseIntakeOutput()`, which every Gemini response passes through before the user sees it. No network is used: each test feeds hand-written model output.

| # | Test | What it proves |
|---|---|---|
| 23 | accepts schema-valid output, derives the provider and marks every unstated field as inferred | Valid output becomes workload lines. `provider` comes from the catalog, not the model, and every field the model didn't claim as stated is flagged as inferred. |
| 24 | **overrides the model's 'stated' claim when the number never appears in the user's text** | If the model says "160,000 calls" was stated but the user wrote "about 40k chats", the field is still marked inferred. "160k", "4,000" and "60%" in the text are recognised. |
| 25 | rejects text that is not JSON | Prose such as "Sure! Here is your workload…" is rejected as `invalid_json`. |
| 26 | rejects a model ID that is not in the catalog | `gpt-4` is rejected, so a hallucinated model can't reach the cost engine. |
| 27 | rejects out-of-range shares, negative volumes and unknown task types | The numeric bounds Gemini never sees (shares 0–1, volumes ≥ 0) are enforced. |
| 28 | rejects missing fields and more lines than the form allows | A line missing `assumption`, or 11 lines, is rejected. |
| 29 | distinguishes 'not a workload' and empty output from malformed output | Off-topic input gets its own reason so the UI can show a helpful message. |

## Intake abuse protection and fallback — [src/lib/intake/intake.test.ts](src/lib/intake/intake.test.ts)

These test `runIntake()` with fake rate-limit, spend and model functions, so the order of checks and every fallback path is covered without calling Gemini or Postgres.

| # | Test | What it proves |
|---|---|---|
| 30 | returns extracted lines and settles the reservation to the real cost | The happy path reserves the worst-case cost, then settles to the cost computed from token usage. |
| 31 | rejects over-length input before spending anything | Input over 2,000 characters never reaches the rate limiter or the model. |
| 32 | never calls the model when the AI is off, the IP is rate limited or the daily cap is reached | All three guards stop the call before Gemini, and a rate-limited request doesn't use up spend budget. |
| 33 | falls back on timeout and keeps the full reservation, since a cancelled call may still be billed | A timeout returns the fallback message pointing to the manual form and doesn't release the reserved spend. |
| 34 | falls back when the model returns schema-invalid data, still recording what it cost | Bad output gives `invalid_output`, but its real cost still counts toward the daily cap. |
| 35 | fails closed when the rate-limit store is unreachable | If Postgres is down, Gemini isn't called, so an outage can't become unmetered spend. |
| 36 | keeps the worst-case cost per call far below the daily cap | One call's reserved maximum is under $0.01 against the $4.50/day cap. |

## Workload form — [src/lib/workload-form.test.ts](src/lib/workload-form.test.ts)

The form keeps raw text so users can type freely. These test the conversion to a validated workload, which runs before anything is costed.

| # | Test | What it proves |
|---|---|---|
| 37 | converts the default form into a valid workload | The starting form produces a workload the engine accepts, with the provider taken from the catalog. |
| 38 | accepts thousands separators and turns percentages into shares | "1,200,000" is read as 1.2M and "35" % becomes a 0.35 share. |
| 39 | reports a per-field error for blank, negative and out-of-range input | Each bad field gets its own message, so the user sees exactly what to fix. |
| 40 | rejects a model that is not in the catalog | A retired model ID left in a saved form is caught, not costed at $0. |
| 41 | keeps inferred fields and the assumption, and round-trips to the same workload | Lines from the AI parser keep their "AI guess" flags, and converting them to the form and back gives exactly the parsed workload. |

## Shared reports — [src/lib/report/report.test.ts](src/lib/report/report.test.ts)

| # | Test | What it proves |
|---|---|---|
| 42 | recomputes the result on the server instead of trusting numbers from the browser | A request that includes a forged $9,999,999 result is saved with the engine's own result. |
| 43 | rejects invalid workloads and unknown models without saving | Empty workloads, missing bodies and retired model IDs return 400 and never reach the database. |
| 44 | stops rate-limited requests and reports database failures as retryable | Over the limit returns 429 before saving; a database error returns "unavailable" instead of crashing. |
| 45 | strips the free-text line names, which often contain a company name | A line named "Acme Corp support bot" appears nowhere in the public result, and the totals are unchanged. |
| 46 | only accepts ids shaped like the ones the database generates | Path-like or malformed IDs are rejected before any query. |

## Lead capture and email — [src/lib/lead/lead.test.ts](src/lib/lead/lead.test.ts)

| # | Test | What it proves |
|---|---|---|
| 47 | saves the lead with a normalised email, sends one email and marks it sent | The happy path trims and lowercases the email, keeps optional fields, sends once and records the send. |
| 48 | rejects invalid emails, unknown intents and malformed report ids before touching the database | Bad input returns 400 without using a rate-limit slot or a query. |
| 49 | silently accepts a filled honeypot without saving or emailing | Bots that fill the hidden field get a success response, so they don't adapt, but nothing is stored or sent. |
| 50 | stops rate-limited requests and leads for reports that don't exist | 429 and 404 paths; no lead is saved for a missing report. |
| 51 | emails an address at most once a day, so the form can't be used to spam someone | A second request for the same address within 24 hours saves the lead but sends nothing. |
| 52 | stops sending at the daily email cap but still saves the lead | At 90 emails since midnight UTC, sending stops; the lead is kept. |
| 53 | keeps the lead and reports success without an email when the email provider fails or isn't configured | A Resend error or missing key never loses a lead or shows the visitor an error; the failure is logged. |
| 54 | returns a retryable error when the database is unreachable | A database error returns "unavailable". |
| 55 | links to the public report and leaves out the company name | The email links to `/r/[id]` with the configured base URL and contains the savings figure. |
| 56 | writes a different subject for each intent | Report, Meterline consult and price-alert emails are distinguishable in the inbox. |

**Total: 56 tests** (14 cost engine, 4 catalog, 4 workload schema, 7 LLM output validation, 7 intake guards and fallback, 5 workload form, 5 shared reports, 10 lead capture and email).
