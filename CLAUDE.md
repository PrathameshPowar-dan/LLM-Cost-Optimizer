# Project Rules: LLM Cost Optimizer (for Meterline)

## Stack
- Framework: Next.js (App Router) + TypeScript + Tailwind CSS (no heavy UI component libraries; use plain Tailwind utility classes)
- Database: PostgreSQL on Neon with Prisma ORM
- Validation: Zod
- Testing: Vitest
- Email: Resend
- LLM Provider: Google Gemini API via the official `@google/genai` TypeScript SDK (do NOT use the legacy `@google/generative-ai` package)
- LLM Model: `gemini-3.5-flash-lite` (stored in a config constant, not hardcoded inline; do NOT pass deprecated sampling params like `temperature`, `top_p`, or `top_k`)
- Env vars: `GEMINI_API_KEY`, `DATABASE_URL`, `RESEND_API_KEY` (server-side only, never exposed to client code)
- Deployment: Vercel

## Hard Constraints
1. **AI Boundary:** Use Gemini *only* for the plain-English intake parser. All cost calculations, lever math, and model recommendations MUST be 100% deterministic TypeScript code.
2. **Intake Parsing:** Use Gemini's native Structured Outputs (`application/json` + JSON Schema) paired with server-side `Zod.safeParse()` validation, a request timeout, and a clean fallback to the manual form.
3. **No Double-Counting:** Apply optimization levers sequentially:
   (1) Model downgrade / routing -> (2) Prompt caching on the *target* model -> (3) Batch pricing on the *target* model -> (4) Meterline 20% committed capacity discount last.
4. **Abuse & Cost Safety:** Every Gemini call goes through a Next.js server route with IP rate limiting, max input length, and a hard daily spend cap (< $5/day) tracked in PostgreSQL.
5. **Performance & Accessibility:** Keep client bundles lean to hit Lighthouse mobile scores of Performance >= 85, Accessibility >= 90, Best Practices >= 90.
6. **No Login Required:** Visitors use the tool without signing up. Email is only requested *after* results are shown. Public `/r/[id]` share URLs must strip email and company name.
7. **Code Style:** Clean, typed, modular code. No redundant inline comments. Build one feature at a time—do not scaffold unrequested features.