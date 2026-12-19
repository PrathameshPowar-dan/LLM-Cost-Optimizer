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
