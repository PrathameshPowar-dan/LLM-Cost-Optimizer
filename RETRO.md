# Retro

## 1. The hardest bug, and how I found it

The first real call to the plain-English intake failed. The app did exactly what I'd designed it to do on failure: it showed "The parser is unavailable right now. You can fill in the form below instead." That was the problem. The fallback was so clean that it hid the cause.

**What I suspected:** the API key or the model ID, because those are the usual first-call failures. But with every error swallowed, I had no way to tell which.

**What I tried:** the route caught every error from the SDK and mapped it to `ai_unavailable` without logging anything. I added a `reportError` hook to the intake runner, so every failure stage (guard, model, settle) logs to the server, and ran the call again. The real error was a 400 from Gemini: the schema produced "too many states for serving".

**What worked:** my Zod schema had min/max bounds on every number: requests up to 10 billion, tokens up to 2 million, shares between 0 and 1. `z.toJSONSchema` turned those into `minimum`/`maximum` constraints, and Gemini's constrained decoding compiles constraints into a state machine that got too large. I split the job in two. The schema sent to Gemini keeps only shape (types, enums, required fields, descriptions). Zod still enforces every bound on the server after the response comes back. One schema still generates both, so they can't drift apart.

Two lessons stuck. First, a fallback without logging turns a five-minute bug into an hour. Every catch block in the project now reports what it caught. Second, "structured output" doesn't mean the provider accepts the whole JSON Schema spec. Validation has to happen in my code regardless, which the brief asked for anyway. I also turned off the SDK's default of 5 retries, because each retry is billed and would bypass the daily spend cap.

## 2. A decision I reversed

On Day 1 I wrote the model catalog from memory: six providers, a flagship, mid-tier and small model each, with prices marked `TODO: verify live price`. I planned to use Llama on Groq or Together for the open-weight requirement, as the brief suggests.

On Day 2 I checked every price against the official pricing pages, and much of my catalog was out of date:

- OpenAI's current family had moved to GPT-6 (Astra, Sol, Terra, Luna).
- Gemini 3.8 Flash had been deprecated.
- Mistral Medium was gone.
- DeepSeek now had V4 Pro and V4.1 Flash, with an off-peak discount instead of a batch API.
- Neither Groq nor Together published Llama prices any more.

I reversed two decisions:

1. **I stopped trusting any number I couldn't link to.** Every price in `src/data/models.ts` now traces to a URL and a checked date in PRICING_SOURCES.md. Where a provider doesn't publish what the engine needs (for example, OpenAI's undefined "30m write" cache column), the assumption is written down instead of guessed silently.
2. **I dropped Llama and used OpenAI's open-weight gpt-oss models on Groq.** They're open-weight and served by a hosted provider, with published prices, which is what the requirement is really testing.

This changed how I treat the whole project. "Pricing and benchmark accuracy matters" is in the brief, but I only took it seriously once I saw how quickly my own memory went stale. It's also why tiers come from a published benchmark index with the judgment calls listed in MODEL_TIERS.md, rather than from my opinion of which model is better.

## 3. How the intake prompt evolved

The input that broke version 1 came from the brief's own example:

> "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

Version 1 told the model to "assume N items each run" for recurring jobs. Applied to "a nightly job that tags 200k tickets", that rule means 200,000 a night, or 6 million calls a month, next to 40k chats. That isn't plausible, and it would have inflated the second line's savings 30×. The model didn't even follow the rule consistently: it returned 200k while its own note said "200k nightly runs". So the prompt and the output disagreed. The sentence is genuinely ambiguous. I chose the reading that doesn't invent savings: **a volume with no time period is per month.** Version 2 says so explicitly and writes it into the line's `assumption`, so the user sees it and can change it.

The same example exposed a second problem. Version 1 asked the model to list which fields it had *inferred*. It converted 40k chats into 160k calls, guessed the caching and batch shares, and listed none of them as inferred. A user would have seen guesses presented as their own numbers. Version 2 flips the question: the model lists the fields the user *stated*, and code checks that every stated number actually appears in the user's text (handling forms like "40k", "1.2 million" and "35%"). Anything not verified is marked as a guess. Asking what was stated, then verifying it, fails safe: a wrong answer produces an extra "AI guess" badge, not a hidden assumption. Even v2 claimed the 160k figure was stated, and the code check caught it.

A third fix: on a ticket-tagging job the model once set the repeated-prefix share to 1.0, meaning every token cached. That's impossible, since each ticket's text differs. The prompt now caps it at 0.9 with defaults per task. Three reruns returned 0.1.

Every version and failure is in PROMPTS.md. The prompt is versioned (`intake-v2`), so a future change can be compared against these inputs.

## 4. How I used AI coding tools

I used **Claude Code** (Claude Opus) throughout: scaffolding Next.js and Prisma, writing the cost engine and its tests, the intake route and guards, the UI, and first drafts of the docs. I worked in daily slices that matched the build log, reviewed the diffs, and ran lint, type-check, tests and the real app before each commit.

**What I didn't trust it with:**

- **Prices and benchmark scores.** Every number was checked against the provider's pricing page or the benchmark source and cited.
- **The customer conversations.** Those are my real interviews. The AI only formatted my notes.
- **Business assumptions.** Margins, conversion rates and contract sizes in UNIT_ECONOMICS.md are labelled as assumptions, not presented as facts.
- **Final numbers in docs.** Anything quantitative was re-measured, not taken from a draft.

**When it was wrong and I caught it:**

- **The Day 1 catalog.** It came from the model's memory, and much of it was stale (see answer 2). The live price-page check caught it.
- **MODEL_TIERS.md.** A first draft claimed that every model scoring above 50 on the intelligence index was also in the LMArena top 15. When I checked, two of those models had no visible Arena score at all, so the sentence was corrected to what the data shows.
- **ARCHITECTURE.md.** A draft said the client-side engine was "about 20 KB". I measured the built chunk: it's 41 KB gzipped, because Zod ships with it. The doc now has the measured number.

The pattern: AI is fast at structure and slow to doubt its own facts. My job was to doubt them for it.

## 5. Self-rating

- **Discipline: 8/10.** I committed and logged every day of the six, but my days were short (1–3 hours), and the final day carried more than it should have.
- **Code quality: 9/10.** The engine, intake and lead logic are typed, pure functions with dependencies passed in, and 56 tests cover them without a network. Some UI components are longer than I'd like.
- **Design sense: 8/10.** The results page is clear and accessible (Lighthouse accessibility 100 on both pages), with a chart that follows a validated palette. It's functional rather than memorable.
- **Problem-solving: 9/10.** Each hard problem (the schema rejection, ambiguous volumes, a Neon cold-start transaction timeout) was found by adding visibility first, then fixed at the cause.
- **Product thinking: 8/10.** I built honesty into the product (the "you're in good shape" verdict, no invented savings), but my interviews reached builders rather than budget owners. I learned who the real buyer is later than I should have.
