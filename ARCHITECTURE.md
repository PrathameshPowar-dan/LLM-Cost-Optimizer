# Architecture

> Draft as of Day 4 (2026-12-22). The intake route, guards, cost engine, workload form and results page are built. Parts marked *(planned)* land on Day 5.

## System diagram

```mermaid
flowchart LR
    U[Visitor's browser] -->|plain-English text| IR["POST /api/intake<br/>(Next.js route, Node)"]
    U -->|manual form| F["Workload form<br/>(localStorage)"]

    subgraph Server["Vercel serverless"]
        IR --> RL{Per-IP rate limit}
        RL -->|over limit| FB[Fallback message]
        RL --> SC{Reserve worst-case cost<br/>under daily cap}
        SC -->|cap reached| FB
        SC --> GM[Gemini 3.5 Flash-Lite<br/>structured JSON, 10 s timeout]
        GM -->|timeout / error| FB
        GM --> V[Zod validation +<br/>stated-number check]
        V -->|invalid| FB
        V --> OUT[Extracted lines +<br/>inferred-field flags]

        RP["POST /api/report (planned)"] --> ENG[Cost engine<br/>pure TypeScript]
        ENG --> DB
        LP["POST /api/lead (planned)"] --> RL2{Per-IP rate limit}
        RL2 --> DB
        LP --> RS[Resend email]
    end

    OUT -->|user reviews and edits| F
    F --> RP
    RL --> DB[(Neon Postgres<br/>RateLimitBucket · DailyUsage<br/>Report · Lead)]
    SC --> DB
    DB --> SH["/r/[id] public report<br/>+ OG image (planned)"]
```

## Data flow: plain English to report

1. **Describe.** The visitor types a description, for example *"support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets"*.
2. **Validate input.** `POST /api/intake` rejects empty or >2,000-character input with a 400 before anything else runs.
3. **Rate limit.** A fixed one-hour window per hashed IP is incremented in Postgres with `INSERT … ON CONFLICT DO UPDATE … RETURNING count`. More than 10 calls an hour returns 429.
4. **Reserve spend.** A single conditional `UPDATE "DailyUsage" … WHERE total + reserve <= cap` reserves the worst-case cost of one call ($0.0064: 8,000 input + 2,048 output tokens at Flash-Lite prices). If no row updates, the cap is reached and Gemini is never called.
5. **Extract.** Gemini returns JSON constrained by the output schema ([PROMPTS.md](PROMPTS.md)). It only extracts and estimates inputs. It never sees prices or computes savings.
6. **Settle.** The reservation is replaced with the real cost from `usageMetadata` (prompt + output + thinking tokens). On timeout the full reservation is kept, because a cancelled call may still be billed.
7. **Validate output.** Zod checks shape and bounds. The provider comes from the catalog, and any number the model claims was "stated" is checked against the user's text. Failures return a reason code and a message; the client shows the message and keeps the manual form ready.
8. **Review.** The extracted lines fill the same form used for manual entry. Inferred values carry an "AI guess" badge alongside the parser's one-line note, editing a field clears its badge, and nothing is costed until the user presses Calculate. The form is saved to `localStorage` and validated with Zod when it's read back, so a stale or tampered entry falls back to the default.
9. **Calculate.** The cost engine ([src/lib/engine](src/lib/engine)) runs on the reviewed workload, in the browser: the engine, price catalog and Zod schemas ship as one 41 KB gzipped chunk of pure functions, so results appear instantly and need no server call. On Day 5 the server re-runs the same engine before saving a report, so a shared URL never trusts client-computed numbers. It's pure TypeScript: catalog prices, tier rules from [MODEL_TIERS.md](MODEL_TIERS.md), and levers applied in a fixed order (downgrade → routing → caching on the target → batch on the target → Meterline 20%).
10. **Save and share.** *(planned)* The report is stored in `Report` and gets a public `/r/[id]` URL with a dynamic OG image. Email and company name are stored only in `Lead` and never rendered on the public page.

## Why this stack

| Choice | Why |
|---|---|
| **Next.js (App Router) + TypeScript** | One codebase for the UI, the API routes that hold secrets, and server-rendered share pages with dynamic OG images, which is the growth loop. TypeScript types are shared by the engine, the Zod schemas and the UI. |
| **Tailwind, no component library** | Small client bundle for the Lighthouse ≥ 85 mobile target. The UI is a form, a results page and a chart, so a component library would mostly add weight. |
| **Neon Postgres + Prisma** | A real database for leads and reports, with serverless-friendly connections. Rate-limit and spend counters live here too: serverless instances share no memory, and a second store such as Redis would add another service and another secret for a low-traffic tool. |
| **Gemini 3.5 Flash-Lite** | Extraction is a small, well-specified task, so the cheapest model with native JSON-Schema structured output fits. About $0.0026 per call measured. |
| **Zod** | One schema both generates the JSON Schema sent to Gemini and validates what comes back, so the two can't drift apart. |
| **Vitest** | Fast, needs no configuration, and runs the engine tests in CI with no network or database. |

## Keeping LLM cost and latency bounded

| Bound | Value | Where |
|---|---|---|
| Input size | 2,000 characters | `INTAKE_LIMITS.maxInputChars` |
| Output size | 2,048 tokens, including thinking | `maxOutputTokens` |
| Thinking | `LOW` | `thinkingConfig` |
| Latency | 10 s, via an `AbortSignal` plus the SDK timeout; route `maxDuration` 20 s | `requestTimeoutMs` |
| Retries | none (`attempts: 1`). The SDK default is 5, and each retry would cost money outside the cap | [gemini.ts](src/lib/intake/gemini.ts) |
| Per visitor | 10 calls per IP per hour | `RATE_LIMITS.intake` |
| Per day | $4.50 hard cap, below the brief's $5 limit | `DAILY_SPEND_CAP_USD` |
| Per call | worst case $0.0064, measured average $0.0026 | `MAX_INTAKE_COST_USD` |

**What happens when the cap is hit:** the reserve step fails, Gemini isn't called, and the route returns 503 with *"The parser has hit today's usage limit and resets at midnight UTC. You can fill in the form below instead."* The manual form and the cost engine don't use the LLM, so the tool keeps working fully. The counter resets at 00:00 UTC because rows are keyed by UTC date.

**Why the cap can't be overshot:** the reserve-then-call order means concurrent requests can't all pass a check and then all spend. The reservation and the cap check happen in one atomic `UPDATE`. Reserving the worst case and settling down to the real cost keeps the recorded total at or above actual spend. The reserved 8,000 input tokens is well above the real maximum (about 1,400 tokens of system prompt, about 800 of schema and at most about 600 from a 2,000-character description), and `maxOutputTokens` caps the rest.

**Fail closed:** if Postgres is unreachable, the rate-limit and reserve steps throw and the route returns "unavailable" without calling Gemini. A database outage never becomes unmetered spend.

**Kill switch:** setting `INTAKE_AI_DISABLED=true`, or removing `GEMINI_API_KEY`, turns the parser off. Users get the manual form with a clear message.

## Handling 10,000 reports a day

At 10k reports/day, assuming one intake call per report, the LLM costs about $26/day at the measured $0.0026 per call, so the $4.50 cap would need raising first. What I'd change:

1. **Spend cap by policy, not by panic.** Raise the cap to match the budget, keep the atomic reservation, and add per-hour sub-caps so a burst at 09:00 can't use up the whole day.
2. **Move rate limiting to Redis (Upstash) or Vercel's edge middleware.** Each intake call currently makes 4–5 Postgres queries (bucket cleanup and increment, reserve, settle). At ~0.1 requests/second that's fine. With bursty traffic, a sliding-window limiter at the edge rejects abuse before it reaches a serverless function or the database.
3. **Cache identical descriptions.** Hash the normalised description and reuse the extracted lines for 24 hours. Launch-day traffic is full of people pasting the example text.
4. **Pre-render reports.** Reports are immutable once created. Render `/r/[id]` and its OG image once, cache them on the CDN, and invalidate only if the catalog prices change.
5. **Version the catalog.** Store the catalog version with each report so old reports stay reproducible after prices change. This is also what price-change alerts would be built on.
6. **Use a Neon connection pooler** (already the pooled endpoint) and add an index-only query for the daily counter. Archive `RateLimitBucket` rows with a scheduled job instead of the inline cleanup used today.
7. **Observability.** Send `[intake]` errors and reason codes to a log drain and alert when `invalid_output` or `timeout` rates rise. Prompt regressions show up there first.
