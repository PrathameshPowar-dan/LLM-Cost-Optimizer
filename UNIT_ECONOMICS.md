# Unit economics

Rough numbers, with every assumption stated. **Measured** values come from this build; everything else is an assumption Meterline should replace with real figures.

## What a customer is worth

| Assumption | Value |
|---|---|
| Customer's monthly LLM spend at list price, *after* Rightsize's changes | $5,000 |
| Price Meterline charges (20% off list) | $4,000/month |
| Meterline's cost of capacity (assumed 30% off list, from volume commitments) | $3,500/month |
| **Gross profit** | **$500/month (12.5% margin), $6,000/year** |
| Contract | 12 months, 80% renewal, so about 2 years average lifetime |
| **Lifetime gross profit** | **about $12,000** |
| **Annual contract value (revenue)** | **$48,000** |

We base this on the optimised bill on purpose. Rightsize shrinks what Meterline discounts, so counting list spend before optimisation would overstate value.

## Cost to serve (measured)

One plain-English intake call costs **$0.0026** on average (13 live calls on Day 3, $0.033756 in total), with a worst case of $0.0064. The cost engine runs in the browser. At 10,000 visitors a month, infrastructure is about **$68/month**: Vercel Pro $20, Neon $19, Resend $20, LLM about $8 and a domain. That's about $0.017 per calculation, which is negligible next to acquisition cost.

## Acquisition cost per channel

No paid budget, so founder time is the cost, valued at **$50/hour**. Users are calculating users. The gateway channel converts better because its leads are already trialling Meterline.

| Channel (from GTM.md) | Time | Users | Cost per user | User → customer | **CAC** |
|---|---|---|---|---|---|
| Interview referrals and network | 5 h | 15 | $17 | 0.5% | $3,300 |
| Show HN | 8 h | 40 | $10 | 0.24% | $4,200 |
| Reddit and forum answers | 7.5 h | 20 | $19 | 0.24% | $7,800 |
| X / LinkedIn price-change posts | 6 h | 15 | $20 | 0.24% | $8,300 |
| Newsletter tip lines | 2 h | 10 | $10 | 0.24% | $4,200 |
| **Meterline gateway trials** | 1 h of an account manager per report | 1 | $50 | 15% | **$330** |

The 0.24% rate for organic users comes from the funnel below.

## Conversion rates needed

**Assumed funnel:** report (calculation) → consult request at **3%** (only high-savings workloads get the offer) → call booked at **40%** → paying at **20%**. That makes **report → call booked = 1.2%** and **user → customer = 0.24%**.

**Break-even rule:** CAC must be recovered from first-year gross profit ($6,000).

At a blended $15 per organic user:

- maximum CAC = $6,000, so user → customer must be at least **0.25%** ($15 / $6,000);
- at the assumed 3% and 40% upstream rates, **call → paying must be at least 21%**;
- if calls close at only 10%, report → call booked must reach **2.5%**, more than double the assumption.

The assumed funnel sits right at break-even on organic channels alone. The gateway channel ($330 CAC) is what makes the business clearly profitable.

## $1M ARR in 18 months

At $48,000 ACV, $1M ARR is **21 customers**.

| Path | Customers needed | What has to be true |
|---|---|---|
| Organic only (0.24%) | 21 | 8,750 calculations, about 22,000 visitors: **about 1,200 visitors a month for 18 months** at 40% calculation rate |
| Organic + gateway | 12 organic + 9 gateway | 5,000 calculations (about 700 visitors a month) **and** 60 gateway trials (about 3–4 a month) at 15% |

**What would have to be true:**

1. Closed customers average **$5,000+ a month** in *optimised* spend. If it's $2,000, ARR per customer drops to $19,200 and the target needs 52 customers.
2. **Call → paying stays at or above 20%**, which depends on Rightsize's numbers surviving the prospect's own testing.
3. Traffic holds at **700–1,200 visitors a month** after launch, from price-change posts and share links rather than one HN spike.
4. Meterline wires Rightsize into gateway trials, the only channel with CAC far below first-year gross profit.

If any of the first two fail, the tool is still worth running as a cheap lead source. But it won't reach $1M ARR on its own.
