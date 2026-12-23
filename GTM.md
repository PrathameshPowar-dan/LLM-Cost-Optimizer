# Go-to-market

How Rightsize reaches the teams Meterline wants to talk to. Evidence comes from three interviews in [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md). Where they don't support a claim, this document says so.

## Who it's for

**Primary:** the engineering lead or technical founder at a startup or scale-up spending roughly **$1k–$50k a month** on LLM APIs, across one to three providers.

- They own the bill, or get asked about it, but comparing 18 models across six price pages isn't anyone's job.
- They're sceptical of vendor calculators, which always conclude "buy from us".
- They have a quality bar they can describe ("must stay frontier" for the product, "good enough" for internal tagging) but have never written it down per workload.

**Not for:** teams under ~$200 a month (the honest answer is "don't bother", which the tool says), or enterprises with procurement teams and negotiated contracts.

**What the interviews say about this profile:**

- **Confirmed: nobody's job is comparing models.** Each picked a model by habit or by free tier: "I followed tutorials… picked one that was easy to integrate and had a free tier" (Tanmay), "we started with a model the team already knew" (Priya).
- **Confirmed: trust needs the working shown.** "Show the calculation, including input and output tokens, cache hits and retries" (Priya).
- **Confirmed: quality bars differ per use case.** Cheaper models are fine for "basic extraction and classification", but "I'd be careful with customer-facing answers" (Priya).
- **Not yet tested: the spend range.** None of the three is in it. Rohan spends $5–15 a month, Tanmay "almost nothing", and Priya didn't know. Two named the real budget owner: a senior developer and "the person responsible for our infrastructure budget". **The $1k–$50k buyer is still an assumption.** Interviewing those referrals is the first job of week 1.
- **New: builders and budget owners are different people.** The person who describes the workload (the builder) may not be the person who talks to Meterline. A share link that a builder sends to their lead is the bridge, which makes the share loop more important than a direct email ask.

## Positioning

> **Find out what your LLM bill should cost.** A free, honest breakdown of which cheaper models meet your quality bar and which pricing levers you're missing, with every number traceable to a public price page.

What makes it different from a pricing page or a vendor calculator:

1. **It reads your workload, not a model list.** Describe it in plain English; costs are per use case.
2. **It respects quality.** Recommendations never go below the tier you need, using published benchmarks ([MODEL_TIERS.md](MODEL_TIERS.md)).
3. **It counts each saving once.** The levers are applied in a fixed order, so the total isn't inflated.
4. **It tells you when not to bother.** Small savings get "you're in good shape".
5. **No sign-up.** Email is asked for only after the results.

## Channels

Ranked by expected return for effort at launch.

### 1. The share loop (built)
Every report gets a public link with a preview card showing the savings figure. When an engineer drops "we could save $33k a year" into team Slack, everyone who sees the card has the same bill.
- **Lever:** the share button sits next to the results, and the link never exposes the sharer's email or company.
- **Measure:** share rate and loop conversion ([METRICS.md](METRICS.md)).

### 2. Launch where engineers argue about model prices
- **Show HN** post on a weekday morning (US time), framed as the method rather than the product: "We priced 18 models across 6 providers and found most teams overpay through caching, not model choice." Link to the methodology docs.
- **r/LocalLLaMA, r/MachineLearning (Saturday self-promo thread), r/OpenAI**: answer existing "how do I cut my API bill" threads with a link only where it answers the question.
- **X / LinkedIn**: one post per finding with a real report card image, for example the share of savings that comes from caching alone.
- **Indie Hackers / founder communities**: founders feel the bill personally.

### 3. Meterline's own sales motion
- Sales uses Rightsize live on discovery calls. The prospect describes their workload, and the report becomes the agenda.
- Existing Meterline customers get a link to share with peers. A report from a peer is warmer than an ad.

### 4. Price-change moments
Model prices change often ([PRICING_SOURCES.md](PRICING_SOURCES.md)). Each change is a reason to post: "Haiku 5.5 just made chat X% cheaper; here's what it does to a typical support bot." The "tell me when prices drop" list gets the same news by email.

### 5. Search (later)
Comparison pages generated from the catalog ("GPT-6.3 Astra vs Claude Haiku 5.5 for classification: monthly cost at 100k requests"). These are cheap to build because the engine already computes them, but they need a few weeks to rank, so they come after launch.

## First 30 days

| Week | Goal | Actions |
|---|---|---|
| 1 | 10 real reports from people who aren't us; 3 interviews with budget owners | Send the tool to the three interviewees and ask them to break it. Interview the budget owners they referred us to (a senior developer, an infrastructure-budget owner) and other teachers building class apps. |
| 2 | Public launch | Show HN, two subreddit answers, an X thread with a real (permissioned) report card |
| 3 | First qualified conversation | Follow up personally on every `consult` lead within one business day |
| 4 | Decide what's working | Compare channels by qualified leads, not visits. Double down on one. |

## What would make us change course

- **Most reports show small savings.** The audience skews too small. Move toward communities of teams with production AI features.
- **Big savings but few consult leads.** People take the advice and leave. Test a stronger reason to talk: an implementation checklist or a migration estimate.
- **Interviewees say the quality bar is wrong.** Revisit the tier thresholds before spending on distribution. So far the per-task bar matches what we heard (easy tasks cheap, customer-facing answers careful). But only one interviewee had a way to measure quality at all ("we run a set of sample inputs"), so benchmark tiers need plain-language labels.
- **Most demand is for forecasting, not auditing.** Two of three asked what an app *will* cost before launch ("before sharing it with an entire class", "if 1,000 people use it"). If more interviews agree, lead the landing page with "what will this cost?" as well as "what should this cost?".

## Risks

| Risk | Mitigation |
|---|---|
| Prices go stale and a reader catches an error | Every price links to its source with a checked-on date. Re-check before each launch post. |
| The tool reads as a Meterline ad | The "you're in good shape" verdict, the methodology docs, and a Meterline discount that's never in the headline number |
| Recommendations look too aggressive (99% cheaper) | Show tier and trade-off per option, and explain that list price isn't the whole migration cost |
