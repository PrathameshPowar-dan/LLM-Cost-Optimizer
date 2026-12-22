# Landing copy

The copy on the live page, plus the reasoning behind it. Everything here ships in [src/app/page.tsx](src/app/page.tsx) and [src/components/](src/components/); the product name is one constant in [src/lib/site.ts](src/lib/site.ts).

## Who it's for

An engineering lead or founder at a startup spending roughly $1k–$50k a month on LLM APIs. They know the bill is too high but haven't had time to compare models, and they don't trust vendor calculators that always conclude "buy from us".

## Name: Rightsize

"Rightsizing" is the word cloud-infrastructure teams already use for matching instance size to actual load. The tool does the same for models: each workload gets the smallest model that still meets its quality bar. It's one word, says what the tool does, and doesn't promise a number.

Rejected:
- **TokenTrim** sounds like it shortens prompts, which the tool doesn't do.
- **Meterline Calculator** looks like a vendor pitch, which undercuts the honest "you're fine" result.
- **LLM Cost Optimizer** describes the tool but isn't a name.

## Hero

**Headline:** Find out what your LLM bill should cost.

**Subheadline:** Most teams overpay by running every request on a frontier model and ignoring caching and batch discounts. Describe your workload and see, line by line, what a cheaper setup that still meets your quality bar would cost. Free, no sign-up, about two minutes.

Why: the headline is the reader's question, not our claim. "Should cost" implies there's a correct answer, which there is: list prices are public, and the maths is deterministic. "Still meets your quality bar" answers the first objection, which is "cheaper models are worse". "No sign-up" is stated up front because email is only asked for after results.

## How it works (three steps)

1. **Describe it, or fill it in.** Tell us which models you call, for what, and roughly how often. Plain English works; so does the form.
2. **We match your quality bar.** Each line is checked against 18 models from six providers, ranked by published benchmark tier, at today's list prices.
3. **See every lever, counted once.** Model switch, routing, prompt caching and batch pricing are applied in order, so the savings add up exactly.

## Intake box

- **Label:** Describe your workload in plain English
- **Help:** Name the models, what they do and rough volumes. We'll fill in the form for you, and you can correct anything we guessed.
- **Button:** Fill in the form (loading state: "Reading…")
- **Success:** Filled in 2 workload lines below. Check the fields marked "AI guess".
- **Failure:** every failure ends with "You can fill in the form below instead." so the visitor is never stuck. Full list in [src/lib/intake/run.ts](src/lib/intake/run.ts).
- **Inferred fields** carry an "AI guess" badge (text, not just colour), alongside the parser's own note on what it assumed.

## Form

- **Heading:** Your workload
- **Help:** One line per use case. Saved in this browser, so you can come back to it.
- **Primary button:** Calculate savings
- **Field hints:** these state the unit, because the most common input mistake is mixing them up. "API calls, not conversations". "System prompt + context + user text". "Share of input that is identical across calls". "Share of calls that can take up to 24h".

## Results

- **Hero figure:** Estimated annual savings, e.g. **$49,560**, with "98% off your current bill, before any Meterline discount." Annual is the headline because it's the number a lead takes to a budget conversation. The Meterline discount is kept out of it so the headline is achievable without buying anything.
- **Tiles:** Current monthly spend · Optimised monthly spend · With Meterline commitment
- **Chart title:** Where the savings come from. Subtitle: "Monthly savings per lever, applied in this order so nothing is counted twice."
- **Per line:** one sentence on why, then the top 3 options with tier, monthly cost and the trade-off (for example "requires moving to Anthropic" or "same provider, swap the model ID").

## Verdicts

**Over $1,000 a month in savings**
> **You're leaving real money on the table.** Above $1,000 a month in savings, a committed-capacity deal is worth a conversation. Meterline's 20% discount on the optimised bill adds another $X a year on top of the changes above.

The pitch comes after the free savings, and is sized honestly. The 20% is applied to the already-optimised bill, so the Meterline number is smaller than a vendor calculator would show. That's deliberate.

**Under $50 a month in savings**
> **Honestly, you're in good shape.** The changes above save under $50 a month. That's probably not worth an engineer's afternoon of migration and testing. Prices fall often, so this may change.

Telling a visitor not to bother earns trust, and the "prices fall often" line sets up the "tell me when prices drop" signup (Day 5).

**$50–$1,000:** no banner. The numbers speak for themselves.

## Footer

Estimates use published list prices. · Pricing sources · How we rank models

Both link to the methodology docs in the repo, so anyone can check the numbers.

## Words we avoid

- "AI-powered". The AI only fills in the form; every number is deterministic.
- "Up to X% savings". The tool shows your number, not a best case.
- Testimonials or logos. There are none yet, and inventing them would undercut the whole pitch.
