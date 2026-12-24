# Build Log

## Day 1 — 2026-12-19
**Hours worked:** 2hrs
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
**Hours worked:** 1hr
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

## Day 3 — 2026-12-21
**Hours worked:** 2hrs
**Shipped today:** The plain-English intake, end to end against the real Gemini API and Neon database. `POST /api/intake` validates input length, applies a per-IP rate limit stored in Postgres, reserves the worst-case cost against the $4.50 daily cap in one atomic `UPDATE`, calls `gemini-3.5-flash-lite` with JSON-Schema structured output, a 10 s timeout and no retries, settles the reservation to the real token cost, then validates the output with Zod. Every failure (rate limit, cap, timeout, 503, bad JSON, off-topic text) returns a clear message and leaves the manual form ready. Created the first database migration. Wrote PROMPTS.md and a first draft of ARCHITECTURE.md. 35 tests pass, 14 of them new for intake.
**Learned:** Gemini's structured output rejects schemas with min/max bounds on numbers ("too many states for serving"), so the schema sent to Gemini only constrains shape and Zod enforces bounds afterwards. The SDK retries up to 5 times by default, and each retry is billed without passing through the spend cap, so retries are off. Asking the model which fields it *inferred* under-reports guesses. Asking which it was *told*, then checking in code that those numbers appear in the user's text, fails safe.
**Stuck on:** The first real call failed with only a generic "unavailable" message because errors were swallowed. I added an error hook that logs to the server to find the schema problem. Also hit a real Gemini 503 ("high demand") mid-testing; the fallback handled it, but it showed that fallback isn't a rare edge case.
**Tomorrow:** The workload form (manual entry, review of extracted lines with inferred values highlighted, saved across reloads) and the results page: headline numbers, per-line breakdown, top-3 options, lever chart, and honest handling of savings under $50 or over $1,000. LANDING_COPY.md.

**Assumptions made today:**
- A "chat" is about 4 model calls and an agent task about 8, because bills count calls, not conversations. Shown to the user as inferred.
- A volume with no time period ("a nightly job that tags 200k tickets") is read as per month, not per run. Reading it per run would inflate savings 30×.
- Older or vague model names ("GPT-4-class") map to the provider's current model of the same size (mini/lite → small, pro/opus → flagship, otherwise mid), always marked inferred, with the user's wording kept.
- Rate limit is 10 intake calls per IP per hour, keyed by a SHA-256 of `x-forwarded-for`, which Vercel sets itself and clients can't spoof there.
- A timed-out call keeps its full reservation against the cap, because Google may still bill it.

## Day 4 — 2026-12-22
**Hours worked:** 1.5hr
**Shipped today:** The user-facing product. A landing page with a plain-English intake box and a manual workload form, with up to 10 lines saved in the browser. Lines from the AI parser land in the same form: every guessed field carries an "AI guess" badge alongside the parser's note, and editing a field clears its badge. The results section has annual savings as the headline, then current, optimised and with-Meterline monthly tiles, a lever chart with a table view, and a per-line breakdown with a one-sentence reason and the top three options. Savings over $1,000 a month get a Meterline banner; under $50 gets an honest "you're in good shape". Named the product Rightsize and wrote LANDING_COPY.md. 40 tests pass (5 new for the form).
**Learned:** Reading `localStorage` with `useSyncExternalStore` (with a server snapshot) avoids both the hydration mismatch and the set-state-in-effect pattern React 19's lint rules flag. The store has to return the same object while the stored string hasn't changed, or React re-renders forever. Keeping form fields as strings and converting them only at Calculate lets people type "1,200,000" or clear a field without the input fighting them.
**Stuck on:** The chart's first version printed "Not applicable" for caching on the default line, but caching ran there and saved $0: a 50% share of 2,000 tokens is a 1,000-token prefix, just under the 1,024-token cache minimum. It now prints $0 and the tooltip explains each lever. On a 390 px screen the options table's trade-off column was cut off, so the trade-off now sits under the model name.
**Tomorrow:** Save reports server-side (the server re-runs the engine rather than trusting the browser), the public `/r/[id]` page with a dynamic OG image, lead capture with rate limiting and a Resend confirmation email, and the "tell me when prices drop" signup. Deploy to Vercel. GTM.md, UNIT_ECONOMICS.md, METRICS.md.

**Assumptions made today:**
- Costs are calculated in the browser, since the engine is deterministic and the prices are public. Nothing is saved until the user asks for a shareable report.
- The headline figure is annual savings without the Meterline discount, so it's achievable without buying anything. The Meterline figure is shown separately and applied to the already-optimised bill.
- No verdict banner between $50 and $1,000 a month; the numbers speak for themselves.
- A new visitor's first line defaults to GPT-6.3 Astra chat at 100k requests a month, so the first Calculate shows a realistic result instead of zeros.

## Day 5 — 2026-12-23
**Hours worked:** 3hrs
**Shipped today:** Saving, sharing and lead capture.
- **Saving.** "Copy share link" sends the workload to `POST /api/report`. The server re-validates it, re-runs the engine and stores the result, so a shared report can't carry numbers edited in the browser.
- **Public report.** `/r/[id]` is a cached, `noindex` page with a dynamic 1200×630 preview image and a Twitter large-image card. It strips the free-text line names, since people type their company into them, and never reads the `Lead` table where emails and company names live.
- **Lead capture.** The form appears after results and adapts to the verdict: "Talk to Meterline" above $1,000 a month in savings, "Email me this report" in the middle, "Tell me when prices drop" under $50. It's protected by a honeypot, a per-IP rate limit, one email per address per day and a cap of 90 emails a day. The report email goes through Resend.
- **Docs.** Wrote GTM.md, UNIT_ECONOMICS.md and METRICS.md, and bumped the CI actions to v5.

55 tests pass (15 new).

**Learned:**
- With Cache Components and Partial Prefetching on, a dynamic route serves a static shell and streams the report in. That means a missing report renders the not-found page with a 200 status, because the status line is sent before the lookup runs. Next adds `noindex`, which is enough for unlisted share links.
- Resend can't send *from* a Gmail address: only Google can verify gmail.com. Until a domain is verified, the sender must be `onboarding@resend.dev`, which only delivers to the account owner. `delivered@resend.dev` is a safe test recipient.

**Stuck on:**
- The first saved report failed with "Unable to start a transaction in the given time". The Neon database was waking from sleep, and the rate limiter wrapped two queries in a transaction with a 2-second wait. The transaction wasn't needed, since the counter upsert is atomic on its own, so I removed it.
- The first email test also failed, because the sender was a Gmail address. The lead was still saved and the visitor still got their link, which is how the fallback is meant to work.

**Tomorrow:** Deploy to Vercel with a production Resend sender. Lighthouse mobile pass (Zod in the client bundle is the first suspect). README with screenshots, demo video and decisions. RETRO.md, and final TESTS.md and BUILD_LOG.md.

**Assumptions made today:**
- A report stores its computed result rather than recomputing on view, so a shared link shows the prices of the day it was made, and says so.
- Reports are public but unlisted: anyone with the link can view them, and search engines are told not to index them.
- One email per address per 24 hours. A second request in that window still saves the lead and shows the link on screen.
- The daily email cap is 90, under Resend's free-tier limit of 100, so a burst can't get the account suspended.
- The "Talk to Meterline" email says Meterline's team will reply, without promising a response time.
- Price-drop signups are stored with intent `price_alert`. The job that re-checks prices and emails subscribers isn't built; ARCHITECTURE.md describes how it would work.

## Day 6 — 2026-12-24
**Hours worked:** 2.5hrs
**Shipped today:** Lighthouse fixes, product changes from the customer interviews, and the final docs.
- **Performance.** Before today, production Lighthouse mobile scored 85 on the home page and 63 on a shared report. The report lost points to a 0.24 layout shift and 1.2 s of blocking time. The results UI and cost engine now load with `next/dynamic` when the visitor first focuses the form, instead of in the first bundle. On the shared report, the "try it yourself" box moved into the streamed content, the skeleton reserves the screen height, and links home no longer prefetch the calculator. Layout shift is now 0 and accessibility is 100 on both pages.
- **From the interviews.** Every line now shows its volumes (requests, tokens, repeated-prefix and batchable shares) and its cost per 1,000 requests, on the results page and on shared reports. The landing page has a hero call to action and a five-question FAQ that covers pre-launch use, unknown token counts, data storage and accuracy.
- **Docs.** README with screenshots, quick start and five decisions. RETRO.md. Rewrote CUSTOMER_CONVERSATIONS.md, GTM.md, UNIT_ECONOMICS.md, METRICS.md and LANDING_COPY.md to the brief's format and word limits. Full interview notes moved to `docs/interview-notes.md`.

56 tests pass (1 new).

**Learned:**
- Lighthouse's mobile Total Blocking Time punishes JavaScript the visitor hasn't asked for yet. Loading the engine on first focus of the form costs nothing in practice, because nobody can click Calculate before focusing the form.
- Content that appears after streaming finishes, such as a box beside the report, causes layout shift unless the fallback reserves its space.
- Writing to a word limit forces you to choose. Halving GTM.md meant keeping only claims I could back with a channel, a number or an interview quote.

**Stuck on:**
- The meta description on `/r/[id]` is streamed with the page, so Lighthouse's SEO audit flags it as missing. Next.js advises against forcing blocking metadata for all crawlers, and the page is `noindex` anyway, so I left it.

**Tomorrow:** Submission. Record the demo video and add its link to the README, confirm CI is green on the final commit, and re-run Lighthouse on the deployed URL.
