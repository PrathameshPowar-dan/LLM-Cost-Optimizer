# Tests

All tests use [Vitest](https://vitest.dev) and run in CI on every push to `main` ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

## How to run

```bash
npm install
npm test            # run all tests once
npx vitest          # watch mode
npx vitest run src/lib/engine   # cost engine only
```

The tests need no environment variables, database or network access.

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

## Model catalog — [src/data/models.test.ts](src/data/models.test.ts)

| # | Test | What it proves |
|---|---|---|
| 14 | has unique model ids | No duplicate IDs in the catalog. |
| 15 | covers every provider with a flagship and a smallest model | All six providers have a flagship and a small model. |
| 16 | has positive prices, sane cache pricing, and a tier for every task type | Every price is positive, cache reads are cheaper than input, batch discounts are between 0 and 1, every task type has a tier, and every model links to its provider's pricing page. |
| 17 | looks up models by id | Catalog lookup works and returns `undefined` for unknown IDs. |

## Workload validation — [src/types/workload.test.ts](src/types/workload.test.ts)

The plain-English intake's output is validated against the same Zod schema before the user reviews it, so these tests also cover LLM output validation.

| # | Test | What it proves |
|---|---|---|
| 18 | accepts a valid multi-line workload | A two-line workload passes. |
| 19 | rejects shares outside 0-1 | A repeated-prefix share of 1.2 is rejected. |
| 20 | rejects unknown task types and providers | An invented task type or provider is rejected. |
| 21 | rejects an empty workload and negative volumes | Zero lines or negative request counts are rejected. |

**Total: 21 tests** (13 cost engine, 4 catalog, 4 validation).
