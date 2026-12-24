# Landing copy

The copy on the live page ([src/app/page.tsx](src/app/page.tsx)). The product name is one constant in [src/lib/site.ts](src/lib/site.ts).

## Name: Rightsize

"Rightsizing" is the word infrastructure teams already use for matching capacity to real load. The tool does the same for models: each workload gets the smallest model that still meets its quality bar. It's one word, says what the tool does, and doesn't promise a number. Rejected: *TokenTrim* (sounds like prompt shortening), *Meterline Calculator* (reads as a vendor pitch).

## Hero

**Headline (8 words):** Find out what your LLM bill should cost.

**Subheadline (22 words):** See which cheaper models meet your quality bar, which caching and batch discounts you're missing, and what you'd save. Free, no sign-up.

The headline is the reader's question, not our claim. "Should cost" implies a correct answer exists, and it does: list prices are public and the maths is deterministic. "Meet your quality bar" answers the first objection, that cheaper models are worse.

## Primary CTA

**Check my LLM bill**: scrolls to the calculator. Inside it, the plain-English box's button reads **Fill in the form**, and the form's button reads **Calculate savings**.

After results, the email ask changes with the verdict:

| Savings | Heading | Button |
|---|---|---|
| Over $1,000/month | Talk to Meterline about committed pricing | Email me the report |
| $50–$1,000/month | Email me this report | Email me the report |
| Under $50/month | Tell me when prices drop | Notify me |

## Social proof block

> **MOCKED: placeholder copy for layout only. Not shown on the live site, and not real customers.**
>
> "We were sending every ticket-tagging call to a frontier model. Rightsize showed us 80% of that spend was unnecessary." — *Head of Engineering, Series A support-software company (mocked)*
>
> "The lever chart was the first cost breakdown my CFO actually understood." — *CTO, seed-stage legal-tech startup (mocked)*
>
> **2,400+ workloads analysed** *(mocked figure)*

We left this off the live page on purpose. Rightsize's pitch is honesty ("you're in good shape" for small bills), and fake testimonials would undercut it. Real quotes replace these once real users give permission.

## FAQ

**Is my data stored?**
Not while you calculate: the form is saved only in your browser, and the maths runs there too. If you use the plain-English box, your text is sent to Google's Gemini API to fill in the form; we don't keep it. A report is saved only when you share it or ask for it by email. Your email and company name are kept for follow-up and never appear on a shared report.

**How accurate is this?**
The prices are each provider's official list prices, with the date checked, and every one links to its source in our pricing sources. The maths is plain code, not AI, so the same inputs always give the same answer. The estimate is only as good as your volumes and token counts, and it doesn't include negotiated discounts, retries or the effort of switching. Test a recommended model on your own prompts before you move.

**How do you decide a cheaper model is good enough?**
Each model gets a quality tier per task type from published benchmark scores, with a lower bar for simple jobs like classification. We never recommend a model below the tier you choose. The rules and sources are in how we rank models.

**I haven't launched yet and don't know my token counts. Can I still use it?**
Yes. Describe what you plan to build and how many people will use it, and the parser estimates token counts and volumes, marking every guess so you can adjust it. It's a quick way to see what a launch will cost before you share an app with a whole class or a thousand users.

**Why is this free?**
Rightsize is built by Meterline, which sells discounted committed capacity for LLM APIs. Teams with large bills are who Meterline talks to, so for big savings we offer a call. For small savings we tell you not to bother, and the headline figure never includes Meterline's discount.

The fourth question comes straight from the interviews: two of the three people we spoke to asked what an app would cost *before* launch ([CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md)).
