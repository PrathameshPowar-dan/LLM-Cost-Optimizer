# Unit economics

What it costs to run Rightsize per visitor, and what a lead needs to be worth to Meterline for the tool to pay for itself. **Measured** numbers come from this build. **Assumptions** are marked and kept as named variables, so Meterline can replace them with real figures.

## Cost to serve

### Variable cost per visitor

| Item | Cost | Source |
|---|---|---|
| Plain-English intake (Gemini 3.5 Flash-Lite) | **$0.0026 per call** average, $0.0064 worst case | Measured: 13 live calls on Day 3 cost $0.033756 in total, recorded in `DailyUsage` |
| Cost engine | $0 | Runs in the browser. No server call until the visitor saves or shares. |
| Saving a report | about $0 | One Postgres insert; within Neon's free compute allowance at this volume |
| Report / OG image views | about $0 | Cached per report (`"use cache"`, `cacheLife("max")`), so repeat views don't touch the database |
| Report email (Resend) | $0 up to 100 a day / 3,000 a month, then $20/month for 50,000 | Resend pricing; the app stops sending at 90 a day |

**Assumption A1:** 60% of visitors who calculate use the plain-English box, averaging 1.3 calls each (one retry or correction).

→ LLM cost per calculating visitor ≈ 0.6 × 1.3 × $0.0026 ≈ **$0.0020**

### Fixed monthly cost

| Item | Launch | At ~10k visitors/month |
|---|---|---|
| Vercel | $0 (Hobby, demo) | $20 (Pro; Hobby doesn't allow commercial use) |
| Neon Postgres | $0 (free) | $0–19 |
| Resend | $0 (free) | $0–20 |
| Domain | ~$1 | ~$1 |
| **Total** | **~$1** | **~$41–60** |

### At 10,000 visitors a month

**Assumption A2:** 40% of visitors complete a calculation.

| | |
|---|---|
| Calculations | 4,000 |
| LLM spend | 4,000 × $0.0020 ≈ **$8** (well under the $4.50/day cap ≈ $135/month) |
| Fixed | ~$60 |
| **Total** | **~$68/month, or about $0.007 per visitor and $0.017 per calculation** |

The daily LLM cap bounds the worst case at $4.50 × 30 = **$135/month** in LLM spend, however much traffic or abuse arrives. Past the cap the tool still works, with the manual form only.

## What a lead is worth to Meterline

The tool's job is to produce qualified conversations for Meterline's committed-capacity offer. It doesn't sell anything itself.

**Assumptions to replace with Meterline's real numbers:**

| Variable | Meaning | Placeholder |
|---|---|---|
| `S` | Optimised monthly LLM spend of a closed customer | $5,000 |
| `m` | Meterline's gross margin on spend it handles, after giving the customer 20% off list | 8% |
| `L` | Average customer lifetime | 18 months |
| `c` | Share of "Talk to Meterline" leads that become customers | 10% |

Gross profit per customer = `S × m × L` = $5,000 × 0.08 × 18 = **$7,200**

Value per consult lead = `c × S × m × L` = **$720**

### Funnel at 10,000 visitors a month

**Assumptions:** A2 as above. 8% of calculations leave an email (A3). 25% of those have savings over $1,000 a month and get the Meterline offer (A4).

| Step | Count |
|---|---|
| Visitors | 10,000 |
| Calculations (A2: 40%) | 4,000 |
| Leads (A3: 8%) | 320 |
| Consult leads (A4: 25%) | 80 |
| Customers (`c`: 10%) | 8 |

**Infrastructure cost per customer** ≈ $68 / 8 ≈ **$8.50**, against $7,200 gross profit.

At these numbers, infrastructure cost is negligible. The real cost is distribution: content, launch time and sales follow-up. The tool breaks even on infrastructure with **one customer every ~100 months**. On a $2,000-a-month marketing budget, it needs about one customer every 3.6 months.

## The honest tension

Rightsize shrinks the bill Meterline discounts. A team on $4,200 a month that follows the advice may drop to $70, and 20% of $70 isn't a business. The bet behind the tool:

1. **Only big bills stay big.** Teams with large spend after optimisation are exactly Meterline's market, and the tool finds them.
2. **Trust converts.** A vendor that says "you're fine, don't buy" for small bills is believed when it says "this one is worth a call".
3. **The alerts list is a pipeline.** "Tell me when prices drop" keeps today's small accounts in touch for when they grow.

If Meterline's margin depends on *list* spend rather than optimised spend, this tool works against it, and the pitch should change. **That question is worth asking Meterline before launch.**

## Sensitivities

| If… | Then… |
|---|---|
| Intake usage doubles (every visitor uses it twice) | LLM cost per calculation rises to ~$0.005; still under $25/month at 10k visitors |
| A bot floods the intake | Capped at 10 calls per IP per hour and $4.50 a day in total |
| A bot floods the lead form | 5 per IP per hour; honeypot submissions are never stored; at most 1 email per address per day and 90 a day in total |
| Conversion `c` is 2%, not 10% | Value per consult lead falls to $144; infrastructure is still under 1% of it |
