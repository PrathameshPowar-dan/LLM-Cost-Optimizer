# Customer conversations

Three conversations, held on 2026-12-23, with people who build on LLM APIs. Full question-by-question notes are in [docs/interview-notes.md](docs/interview-notes.md). Quotes are verbatim from those notes.

## 1. Rohan Jha: teacher who builds classroom AI apps

- **Role:** Teacher, building AI web apps for his classes (1 year)
- **Company stage:** Independent; he builds and pays for the apps himself
- **Approximate monthly LLM spend:** $5–15 on Gemini and OpenAI APIs

**Quotes**
- "When I shared it with the class, everyone started generating questions at the same time. The usage was much higher than I expected."
- "I haven't tried batch pricing because I wasn't familiar with it."
- "I'm not sure what benchmark to use to judge quality."
- "I'd like to know how much an app will cost before sharing it with an entire class. I don't want to receive a large bill unexpectedly."

**Most surprising:** his problem isn't an existing bill that's too high. It's not knowing what a launch will cost. He wants a forecast before 30 students press the button at once.

**What it changed:** each line in the results now shows its cost per 1,000 requests, before and after, which is the "cost per student interaction" he asked for. We also added a landing-page FAQ answer saying the tool works before launch: describe the expected usage, and every guessed number is marked.

## 2. Tanmay Shinde: fresher full-stack developer

- **Role:** Fresher full-stack developer (React, Node.js), building a chatbot and AI features
- **Company stage:** Employed at a company that pays for the API; stage not recorded
- **Approximate monthly LLM spend:** "almost nothing" personally, on free tiers; his employer pays at work

**Quotes**
- "I didn't realize the conversation history was getting longer with every message."
- "I mainly picked one that was easy to integrate and had a free tier."
- "I'd want a simple explanation of where the savings come from. I don't have much experience with token pricing."
- "I'd like something that tells me how much my chatbot will cost if 1,000 people use it."

**Most surprising:** the person building the AI feature never sees the bill: "My senior developer handles that." The builder and the budget owner are different people.

**What it changed:** it confirmed the share link as the main growth loop. A builder runs the numbers, then sends the report to whoever owns the budget. That link never shows the sender's email or company. His "I don't know token pricing" became the FAQ answer saying you can describe usage in plain English and let the parser estimate token counts.

## 3. Priya Patil: backend developer, document AI

- **Role:** Backend developer (3 years) on services for document summaries and information extraction
- **Company stage:** A team with a lead who reviews the monthly bill; stage not recorded
- **Approximate monthly LLM spend:** Unknown to her ("I need to check the billing dashboard"); mostly OpenAI

**Quotes**
- "A background job was sending the same documents more than once. We noticed it when the monthly bill went up."
- "Basic extraction and classification. I'd be careful with customer-facing answers."
- "Show the calculation, including input and output tokens, cache hits and retries."
- "I wouldn't share production API keys with an unknown service."

**Most surprising:** she has already done what Rightsize recommends ("moved simpler tasks to a cheaper model"), and found that the real cost was regression testing, not finding the cheaper model.

**What it changed:** every line in a report, including shared ones, now shows the volumes behind its cost: requests a month, input and output tokens, repeated-prefix share and batchable share. A reader can check the maths. Her line about API keys confirmed our choice to have people describe usage instead of connecting accounts. Retries aren't modelled yet; the FAQ says so.

## Across all three

None of them owns a budget in Meterline's $1k+/month range. Two named the person who does, and those referrals are the next interviews (see [GTM.md](GTM.md)).
