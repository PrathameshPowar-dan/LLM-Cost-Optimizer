# Build Log

## Day 1 — 2026-12-19
**Hours worked:** TODO
**Shipped today:** Project foundation only, no UI yet. Next.js (App Router) + TypeScript + Tailwind scaffold with Vitest, Zod, Prisma and `@google/genai`. Prisma schema on Neon Postgres for `Report`, `Lead` and `DailyUsage` (the last one backs the hard daily Gemini spend cap). Zod schemas for multi-line workloads (task type, quality requirement, repeated-prefix share, batchable share). A typed model catalog covering OpenAI, Anthropic, Google, Mistral, DeepSeek and Llama on Groq, with input/output, cache and batch pricing plus a quality tier per task type. GitHub Actions CI running lint, type-check and tests on every push to `main`, and it's green.
**Learned:** Prisma 7 moved the database URL out of `schema.prisma` into `prisma.config.ts` and requires a driver adapter (`@prisma/adapter-neon`). Next.js 16 generates global types like `LayoutProps`, so CI has to run `next typegen` before `tsc --noEmit` or a clean checkout fails. Vitest exits non-zero when there are no tests, so CI needed real tests from day one.
**Stuck on:** Dependency setup took longer than expected. `vitest` needed `@types/node` 22+ (the scaffold shipped 20), and installing `prisma` pulled an 8.0 release candidate that didn't match the 7.10 client, so I pinned it. `prisma init` also dropped AI-agent skill folders into the repo, which I removed.
**Tomorrow:** Verify every catalog price against the official pricing pages and write `PRICING_SOURCES.md`; back the tier placements with benchmarks in `MODEL_TIERS.md`; build the deterministic cost engine with lever ordering (downgrade/routing → caching → batch → 20% committed discount) and its tests, including the no-double-counting test.

**Assumptions made today:**
- Open-weight provider: Llama on Groq (published per-token and batch pricing).
- DeepSeek's API only offers two models (`deepseek-chat`, `deepseek-reasoner`), so it has no separate "smallest" model in the catalog.
- Daily Gemini spend cap set to $4.50, below the $5 limit in the brief, to leave room for estimation error in per-call cost tracking.
- All catalog prices are marked unverified until checked against live pricing pages tomorrow.

## Day 2 — 2026-12-20
**Hours worked:** TODO
**Shipped today:** Re-checked every price against the six providers' official pricing pages and rebuilt the catalog. Most of Day 1's prices were stale: OpenAI is now on GPT-6, Google on Gemini 4 / Helium, Mistral on Large 4, DeepSeek on V4. Built the deterministic cost engine (`src/lib/engine`). It applies levers in a fixed order: model downgrade → routing → prompt caching on the *target* model → batch on the *target* model → Meterline 20% last. Each lever's saving is measured from the cost after the previous one, so they always sum exactly to the total saving. Quality tiers are now computed from the Artificial Analysis Intelligence Index with a written threshold rule instead of being hand-placed. Wrote PRICING_SOURCES.md, MODEL_TIERS.md and TESTS.md. 21 tests pass.
**Learned:** Providers' cost levers don't compose the same way. Anthropic and OpenAI stack batch on top of cached prices, but Groq says batch "does not stack with prompt caching", so batched traffic there pays whichever is cheaper. DeepSeek has no batch API but halves every rate off-peak, which works the same for jobs that can wait 24h. Caching only works once the prefix is long enough (we use 1,024 tokens) and pays one cache write per 5-minute window, so it's worth little at low volume.
**Stuck on:** Neither Groq nor Together publishes serverless Llama prices any more (Groq shows "Contact Sales", Together lists Llama only for fine-tuning), so I couldn't cite Llama at all. Also, several smaller models (gpt-oss, Mistral Small 4, Ministral 3) have no published Intelligence Index, so they had to default to the lowest tier.
**Tomorrow:** Plain-English intake. Gemini route with structured JSON output, Zod validation, timeout, per-IP rate limit, the daily spend cap backed by `DailyUsage`, and a clean fallback to the manual form. Write PROMPTS.md and keep the inputs that break early prompt versions for RETRO.md.

**Assumptions made today:**
- Open-weight provider is gpt-oss on Groq, because its prices are published. The brief's "Llama on Groq or Together" is an example, and neither host now publishes Llama prices.
- Gemini 3.8 Flash is excluded: deprecated, and its price doubles on 2027-01-01. Gemini 4 cache writes use the 1.25× rate that starts 2027-01-12. Reports describe future months, so forward prices are more honest.
- DeepSeek list prices use the peak rate, and off-peak counts as its "batch" lever.
- Routing assumes a fixed "easy" share per task type (30% chat/RAG/summarisation, 50% classification, 20% code, 10% agentic). It only applies to "must stay frontier" lines, because for the other requirements a full downgrade already captures the easy traffic.
- Models with no published benchmark score are placed in the basic tier rather than guessed.
