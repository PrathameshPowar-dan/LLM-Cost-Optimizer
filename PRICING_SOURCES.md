# Pricing Sources

Every price used by the cost engine ([src/data/models.ts](src/data/models.ts)), with the official page it came from. All prices are USD per 1M tokens, standard (non-priority) tier, short-context unless noted. All were checked on **2026-12-20**.

Where a provider doesn't publish a number the engine needs, the assumption is listed under **Assumptions** for that provider. None of these are guessed silently.

## OpenAI

- gpt-6.3-astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- gpt-6.2-sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- gpt-6.1-terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- gpt-6-luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Prompt caching: write $10.00 / $2.50 / $1.25 / $0.125, read $0.40 / $0.10 / $0.05 / $0.01 (Astra / Sol / Terra / Luna) per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Long context (above 272K input tokens): Astra $16 / $60, cached $0.80; Sol $4 / $15, cached $0.20; Terra $2 / $7.50, cached $0.10; Luna $0.20 / $0.75, cached $0.02 — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Batch API: 50% off input, cached input and output (Batch rows on the page are exactly half of Standard) — https://developers.openai.com/api/docs/pricing — checked 2026-12-20

**Assumptions:** The page lists "30m write" and "12h write" columns without defining them. We use the 30-minute write price as the cache-write cost (1.25× input). Long-context write prices aren't shown, so we apply the same 1.25× ratio.

## Anthropic

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Opus 5.5: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens); $0.50 / $2.50 above 100K — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Prompt caching: write $10.00 / $5.00 / $2.50 / $0.125, read $0.20 / $0.20 / $0.10 / $0.01 (Fable / Opus / Sonnet / Haiku, 5-minute cache) per 1M tokens; Haiku above 100K: write $0.625 / read $0.05 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Batch API: 50% off input and output; cache multipliers stack with the batch discount — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20

## Google Gemini

- gemini-4-carbon: input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- gemini-helium: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- gemini-3.5-flash-lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Prompt caching: read $0.20 / $0.075 / $0.03 (Carbon / Helium / Flash-Lite) per 1M tokens; Flash-Lite storage $1.00 per 1M tokens per hour — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Batch API: 50% off ("Batch API (50% cost reduction)"); Batch tables list cached rates, so caching stacks — https://aistudio.google.com/docs/pricing — checked 2026-12-20

**Assumptions:**
- The page says that from **January 12, 2027**, cache writes on all Gemini 4 models cost 1.25× base input. Reports describe future monthly spend, so Gemini 4 Carbon uses that forward price ($5.00 write).
- For Helium and Flash-Lite, cache writes are billed at the normal input rate. The page doesn't publish a separate write price for them.
- Gemini 4 Carbon supports implicit caching only, and the page lists no storage charge for it.
- Gemini 3.8 Flash is deliberately excluded. Artificial Analysis marks it deprecated, and its price doubles on 2027-01-01.

## Mistral

- mistral-large-4-0: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- mistral-small-4-0-26-03: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- ministral-3-3b-25-12: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Prompt caching: Mistral Large 4 cached input $0.07 per 1M tokens; Small 4 and Ministral 3 list no cached price — https://docs.mistral.ai/inference/pricing and https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-20
- Batch API: 50% off ("Run asynchronous inference on large workloads at a 50% discount") — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-20

**Assumptions:**
- The caching docs don't mention a write charge, so writes are billed as normal input.
- Small 4 and Ministral 3 show "-" for cached input, so the engine gives them no caching discount.
- The docs don't say whether batch and caching discounts stack, so the engine assumes they don't. Batched traffic gets whichever of the two discounts is cheaper.
- Mistral Medium 3.5 is excluded because it was deprecated on 2026-10-31.

## DeepSeek

- deepseek-v4-pro: input $1.32 (cache miss) / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- deepseek-flash (V4.1 Flash): input $0.30 (cache miss) / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- Prompt caching: write $1.32 / $0.30 (cache-miss rate), read $0.044 / $0.006 (cache-hit rate) (V4 Pro / V4.1 Flash) per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- Off-peak pricing: all rates are 50% lower outside 01:00–04:00 and 06:00–10:00 UTC on weekdays — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20

**Assumptions:**
- List prices use the **peak** rates, so DeepSeek's cost is never understated.
- DeepSeek has no batch API. Its off-peak discount fills that role: requests that can wait 24 hours can run off-peak at half price, including cache hits.
- DeepSeek offers only two API models, so it has a flagship and a small model but no separate mid-tier.

## Groq (open-weight)

- openai/gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- openai/gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- Prompt caching: "50% discount for cached input tokens", no write charge — read $0.165 / $0.085 (120b / 20b) per 1M tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-20
- Batch API: 50% off; "The batch discount does not stack with prompt caching discounts" — https://console.groq.com/docs/batch — checked 2026-12-20

**Assumptions:**
- Groq and Together AI both stopped publishing serverless Llama prices: Groq shows "Contact Sales" and Together lists Llama only for fine-tuning. The brief's open-weight requirement is therefore met with OpenAI's open-weight gpt-oss models on Groq, which have published prices.
- Groq offers only these two priced open-weight production models, so there is no separate mid-tier.
