# Go-to-market

## Target user

**The founding or first backend engineer at a seed-to-Series A startup (5–40 people) with an LLM feature in production and an API bill of $1k–$20k a month.** They chose the model at launch and still own it. Nobody has asked them to revisit it, until someone does.

Our interviews ([CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md)) sharpened this: the people building AI features often don't see the bill ("My senior developer handles that"). So we target the engineer who *both* builds and gets asked about cost. That's usually the first engineer at a small startup, and the share link carries the report to the budget owner when they're different people.

## The moment

**What just happened:** the monthly invoice jumped after a launch, a usage spike or a background job gone wrong. Every interviewee's surprise was volume, not price ("everyone started generating questions at the same time"; "a background job was sending the same documents more than once"). Then a founder or finance lead asks, "Why is the OpenAI bill $8k?"

**What they search for:** "reduce OpenAI API cost", "LLM API cost calculator", "Claude vs GPT pricing", "prompt caching savings", "cheapest model for classification", "batch API discount". A second moment from the interviews is before launch: "how much will my chatbot cost if 1,000 people use it".

## Where they spend time

- **Hacker News**, especially threads about model releases and price changes
- **Reddit:** r/LocalLLaMA, r/OpenAI, r/ClaudeAI, r/SaaS
- **Forums and Discords:** the OpenAI Developer Forum (community.openai.com), the Latent Space Discord, and the Vercel and Next.js Discords, where AI-feature builders ask deployment questions
- **Newsletters:** Latent Space, TLDR AI, Ben's Bites, Simon Willison's weblog
- **X:** AI-engineer lists that follow model-pricing posts from people like @simonw and @swyx, plus provider developer accounts

## First 100 users in 30 days, no paid budget

| Week | Action | Target users |
|---|---|---|
| 1 | Send the tool to our three interviewees and the two budget owners they referred us to, and ask each to run a real workload and forward it to one peer | 10 |
| 1 | Post in two teacher and edtech groups Rohan suggested: "see what your class app will cost before you share it" | 5 |
| 2 | **Show HN** on a Tuesday morning, US time, leading with a finding rather than the product: "We priced 18 LLMs across 6 providers. For most workloads, caching saves more than switching models." Link to the methodology docs. | 40 |
| 2–4 | Answer 15 existing "how do I cut my API bill" threads on Reddit and the OpenAI forum, with a report link only where it answers the question | 20 |
| 3–4 | On each provider price change, post a report card on X and LinkedIn: "Haiku's new price makes this support bot X% cheaper" | 15 |
| 4 | Submit to the TLDR AI and Ben's Bites tip lines, with the HN discussion as proof of interest | 10 |

**Total: 100.** Every shared report brings a preview card into a team Slack, so the loop adds users on top of this.

## A channel only Meterline can use

**Meterline's routing gateway already sees real traffic.** Every team that trials the gateway gets a Rightsize report generated automatically from its own request logs, with the actual volumes, token counts and models instead of estimates, sent by its account manager. No competitor or independent calculator has that data. The same reports become Meterline's sales agenda: the prospect's own numbers, with the 20% committed-capacity line at the end.

## Good week-1 numbers

| Metric | Week 1 |
|---|---|
| Visitors | 300 |
| Calculations (40%) | 120 |
| Shared reports | 25 |
| Emails left | 15 |
| Meterline consult requests (savings over $1k/month) | 3 |
| Calls booked | 1 |
| Intake success rate | over 85% |
| LLM spend | under $1/day |

If calculations are high but almost every report shows small savings, we're reaching hobbyists, not startups. Move effort from Reddit to the gateway channel and founder communities.
