# Model Tiers

The engine only recommends a model whose quality tier meets the user's requirement for that task type:

| User's requirement | Minimum tier |
|---|---|
| Must stay frontier | frontier |
| Good enough is fine | strong |
| Cheapest that works | basic (any model) |

## How tiers are assigned

Tiers aren't hand-placed. Each model's tier per task is **computed from one public benchmark score** by a fixed rule in `tiersFromIndex()` ([src/data/models.ts](src/data/models.ts)), so every placement below traces back to a number and a URL.

**Benchmark:** the [Artificial Analysis Intelligence Index v5.1](https://artificialanalysis.ai/leaderboards/models). It's an independent composite that covers reasoning, coding (Terminal-Bench, FrontierCode) and agentic work (AutomationBench, AA-Briefcase), and it lists every provider on one scale. We use each model's highest published score.

**Rule:**

| Task types | Frontier | Strong | Basic |
|---|---|---|---|
| Chat, code generation, RAG/Q&A, agentic/multi-step | index ≥ 50 | 30–49 | < 30 or no score |
| Classification/extraction, summarisation | index ≥ 40 | 20–39 | < 20 or no score |

## Tier table

Scores were checked on 2026-12-20.

| Model | Index | Chat | Classify/extract | Summarise | Code | RAG/Q&A | Agentic | Source |
|---|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | 61 | frontier | frontier | frontier | frontier | frontier | frontier | [leaderboard](https://artificialanalysis.ai/leaderboards/models) |
| GPT-6.2 Sol | 54 | frontier | frontier | frontier | frontier | frontier | frontier | [model page](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| GPT-6.1 Terra | 47 | strong | frontier | frontier | strong | strong | strong | [model page](https://artificialanalysis.ai/models/gpt-6-1-terra) |
| GPT-6 Luna | 24 | basic | strong | strong | basic | basic | basic | [model page](https://artificialanalysis.ai/models/gpt-6-luna) |
| Claude Fable 5.2 | 62 | frontier | frontier | frontier | frontier | frontier | frontier | [leaderboard](https://artificialanalysis.ai/leaderboards/models) |
| Claude Opus 5.5 | 55 | frontier | frontier | frontier | frontier | frontier | frontier | [leaderboard](https://artificialanalysis.ai/leaderboards/models) |
| Claude Sonnet 5.5 | 52 | frontier | frontier | frontier | frontier | frontier | frontier | [leaderboard](https://artificialanalysis.ai/leaderboards/models) |
| Claude Haiku 5.5 | 34 | strong | strong | strong | strong | strong | strong | [model page](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Gemini 4 Carbon | 55 | frontier | frontier | frontier | frontier | frontier | frontier | [leaderboard](https://artificialanalysis.ai/leaderboards/models) |
| Gemini Helium | 55 | frontier | frontier | frontier | frontier | frontier | frontier | [model page](https://artificialanalysis.ai/models/gemini-helium) |
| Gemini 3.5 Flash-Lite | n/a | basic | strong* | basic | basic | basic | basic | [model page](https://artificialanalysis.ai/models/gemini-3-5-flash-lite), [Google docs](https://aistudio.google.com/docs/pricing) |
| Mistral Large 4 | 24 | basic | strong | strong | basic | basic | basic | [model page](https://artificialanalysis.ai/models/mistral-large-4) |
| Mistral Small 4 | n/a | basic | basic | basic | basic | basic | basic | [model page](https://artificialanalysis.ai/models/mistral-small-4) |
| Ministral 3 (3B) | n/a | basic | basic | basic | basic | basic | basic | [model page](https://artificialanalysis.ai/models/ministral-3-3b) |
| DeepSeek V4 Pro | n/a | strong* | strong* | strong* | strong* | strong* | strong* | [Arena text](https://arena.ai/leaderboard/text) |
| DeepSeek V4.1 Flash | 38 | strong | strong | strong | strong | strong | strong | [model page](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| gpt-oss-120b on Groq | n/a | basic | basic | basic | basic | basic | basic | [model page](https://artificialanalysis.ai/models/gpt-oss-120b) |
| gpt-oss-20b on Groq | n/a | basic | basic | basic | basic | basic | basic | [model page](https://artificialanalysis.ai/models/gpt-oss-20b) |

\* Manual override; see below.

### Cross-check against LMArena

Human-preference rankings agree with the frontier group. On the [text arena](https://arena.ai/leaderboard/text) (Dec 17, 2026): GPT-6.3 Astra 1,550 (#1), Gemini 4 Carbon 1,527 (#2), Claude Fable 5.2 1,507, Claude Opus 5.5 1,504. On the [WebDev arena](https://arena.ai/leaderboard/webdev) (Dec 18, 2026): Astra 1,942, Opus 5.5 1,819, Fable 5.2 1,818, Sonnet 5.5 1,771, Carbon 1,757.

## Where we used judgment

1. **The thresholds themselves.** 50 and 30 are our cut-offs, not industry standards. We set 50 because that's where the models leading both LMArena boards sit: Astra, Carbon, Fable, Opus and Sonnet all score 52 or higher. GPT-6.2 Sol (54) and Gemini Helium (55) clear the bar on the index alone, since LMArena doesn't show their scores in its top 15.
2. **A lower bar for classification/extraction and summarisation.** These are short, well-specified tasks where small models usually match large ones, so we lower each threshold by 10 points. This is the main reason GPT-6 Luna and Mistral Large 4 count as strong for these two tasks.
3. **Highest-effort score.** We take each model's top published score, such as "Max" or "Xhigh". Running at that effort produces more output tokens. The engine uses the output-token count the user enters, which reflects how they actually run the model.
4. **No score means basic.** Mistral Small 4, Ministral 3 (3B), gpt-oss-120b, gpt-oss-20b and Gemini 3.5 Flash-Lite have no Intelligence Index published. Rather than guess, we place them at basic, so they're only recommended for "cheapest that works". This is conservative and probably undersells the gpt-oss models.
5. **Override: DeepSeek V4 Pro → strong.** It has no Intelligence Index score but scores 1,458 on the LMArena text board. That's above DeepSeek V4 Flash (1,436), whose successor V4.1 Flash scores 38 (strong) on the index.
6. **Override: Gemini 3.5 Flash-Lite → strong for classification/extraction.** It has no index score, but Google documents it as "optimized for high-volume agentic tasks, translation, and simple data processing" ([pricing page](https://aistudio.google.com/docs/pricing)).
7. **One score per model, not per task.** The index is a composite. Separate coding and agentic indexes aren't published, so a model gets the same tier for chat, code, RAG and agentic work.
