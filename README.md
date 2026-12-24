# Rightsize: an LLM cost optimizer for Meterline

Rightsize shows engineers what their LLM API bill *should* cost. Describe a workload in plain English or fill in a form, and it recommends cheaper models that still meet your quality bar. It also prices the prompt-caching and batch discounts you're missing, and shows the savings line by line. It's built for founding and early backend engineers at startups with a growing API bill. When the savings are large, it hands those leads to Meterline, which resells LLM capacity at 20% off list price.

**Live:** https://llm-cost-optimizer-smoky-six.vercel.app/
**Demo video:** https://www.youtube.com/watch?v=TqcaiXsTE7Q

## Screenshots

| Landing page | Results | Line-by-line breakdown |
|---|---|---|
| ![Landing page with the headline, call to action and how-it-works steps](docs/screenshots/landing.png) | ![Results with headline savings, the Meterline offer and the lever chart](docs/screenshots/results.png) | ![Per-line breakdown with volumes, cost per 1,000 requests and the top three model options](docs/screenshots/line-by-line.png) |

## Quick start

Requirements: Node.js 20+, a [Neon](https://neon.tech) Postgres database, a [Google AI Studio](https://aistudio.google.com) key and a [Resend](https://resend.com) key.

```bash
git clone https://github.com/PrathameshPowar-dan/LLM-Cost-Optimizer.git
cd LLM-Cost-Optimizer
npm install                 # also generates the Prisma client
cp .env.example .env        # then fill in the values below
npx prisma migrate deploy   # creates the tables
npm run dev                 # http://localhost:3000
```

Checks (the same ones CI runs on every push to `main`):

```bash
npm run lint
npm run typecheck
npm test                    # 56 tests, no network or database needed
```

### Environment variables

All of these are server-side only. None is read by client code.

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Neon Postgres connection string (pooled) |
| `GEMINI_API_KEY` | yes | Plain-English intake parser (`gemini-3.5-flash-lite`) |
| `RESEND_API_KEY` | yes | Transactional report emails |
| `RESEND_FROM_EMAIL` | yes | Sender, e.g. `Rightsize <onboarding@resend.dev>` until you verify a domain |
| `SITE_URL` | no | Base URL for email links and share previews. On Vercel it defaults to the production domain. |
| `INTAKE_AI_DISABLED` | no | `true` switches off the parser; visitors use the manual form |

### Deploy

1. Import the repo into [Vercel](https://vercel.com) as a Next.js project.
2. Add the environment variables above in the project settings.
3. Run `npx prisma migrate deploy` once against the production database.
4. Deploy. Every push to `main` redeploys.

## Decisions

1. **The LLM only parses; TypeScript does all the maths.** Gemini turns a description into a workload, and nothing else. Costs, tiers and recommendations come from deterministic code with hand-checked tests. That way the numbers can be reproduced and audited, and a model mistake can't reach a price. The trade-off: the parser can't handle odd billing setups. Those users get the manual form.
2. **The cost engine runs in the browser, and the server re-runs it on save.** Results appear instantly with no server cost per calculation. But a shared report must not show numbers someone edited in the browser, so `POST /api/report` takes only the workload, re-validates it and recomputes. The trade-off is 41 KB gzipped of engine and price catalog sent to the client. It loads lazily on first interaction to protect mobile performance.
3. **Levers apply in a fixed order, each on the result of the last.** Downgrade or routing first, then caching and batch on the *target* model, then Meterline's 20% on the already-optimised cost. Each lever's savings sum exactly to the total (test 5 proves it), so nothing is counted twice. The trade-off: the reported savings are smaller than a tool that adds up each lever separately.
4. **Quality tiers come from a published benchmark, not my judgment.** Tiers are derived from the Artificial Analysis Intelligence Index, with a lower bar for easy tasks like classification. Models without a published score are placed in the basic tier, with one documented exception ([MODEL_TIERS.md](MODEL_TIERS.md)). It's a coarse proxy, and it can't know a team's own evals. But it's consistent and anyone can check it.
5. **Abuse limits live in Postgres, not Redis or an external service.** Per-IP rate limits, the daily LLM spend cap ($4.50, reserved before each call and settled after) and email limits are rows in Neon, updated atomically. That's one fewer service and no extra cost. The trade-off is a database round trip on every guarded request, which is fine at this scale (see [ARCHITECTURE.md](ARCHITECTURE.md) for what changes at 10k reports a day).

## Documentation

| Doc | What's in it |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System diagram, data flow, stack choices, LLM cost bounds, scaling |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Every price with its source URL and check date |
| [MODEL_TIERS.md](MODEL_TIERS.md) | How quality tiers are assigned |
| [PROMPTS.md](PROMPTS.md) | The intake prompt, schema, and what didn't work |
| [TESTS.md](TESTS.md) | All 56 tests and what each proves |
| [BUILD_LOG.md](BUILD_LOG.md) | Daily log, Day 1 to Day 6 |
| [RETRO.md](RETRO.md) | Hardest bug, reversed decisions, AI tool use, self-rating |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Three user interviews and what they changed |
| [GTM.md](GTM.md) · [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) · [METRICS.md](METRICS.md) · [LANDING_COPY.md](LANDING_COPY.md) | Go-to-market, economics, metrics and copy |
