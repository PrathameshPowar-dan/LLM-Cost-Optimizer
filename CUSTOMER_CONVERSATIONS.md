# Customer conversations

Research into how people who build with LLM APIs think about cost. Three interviews were held on 2026-12-23, using the guide below. Answers are recorded as given. The summary at the end is our reading of them.

**Questions asked**

1. What do you build using AI models?
2. Which models or providers do you use?
3. How much do you spend?
4. When did the AI bill last surprise you?
5. Who checks the bill?
6. Have you tried reducing costs?
7. How did you choose your current model?
8. Have you used caching or batch pricing?
9. Where would you accept a cheaper model?
10. What would stop you from switching?
11. How do you check model quality?
12. What would make a savings estimate believable?
13. Have you negotiated pricing?
14. Would you give your email for a report?
15. Anything else I should have asked?
16. Who else should I talk to?

---

## Interview 1: Rohan Jha, teacher

**Role:** Teacher · **Experience:** 1 year · **Date:** 2026-12-23

1. **What do you build using AI models?** I teach students and use AI to build small web apps for my classes. I've made quiz generators, interactive learning tools and apps that explain difficult topics.
2. **Which models or providers do you use?** Mostly Gemini and ChatGPT help me write code when building these applications.
3. **How much do you spend?** Around $5–15 a month on API usage. It depends on how many students are using the apps.
4. **When did the AI bill last surprise you?** I made a quiz generator for my students. When I shared it with the class, everyone started generating questions at the same time. The usage was much higher than I expected.
5. **Who checks the bill?** I manage everything myself. I usually check the dashboard at the end of the week.
6. **Have you tried reducing costs?** Yes. I started limiting the number of questions generated per request. I also reused previously generated questions instead of generating new ones every time.
7. **How did you choose your current model?** I started with Gemini because it offered a free tier. Later, I tried OpenAI to compare the quality of the questions.
8. **Have you used caching or batch pricing?** I've used basic caching to save generated questions. I haven't tried batch pricing because I wasn't familiar with it.
9. **Where would you accept a cheaper model?** Yeah, I'd go with a cheaper model. My web apps mainly deal with text, so I don't see a reason to use a more complex model for what I'm building.
10. **What would stop you from switching?** If I had to change my prompts or rewrite parts of the application, I'd think twice about switching.
11. **How do you check model quality?** I'm not sure what benchmark to use to judge quality. I usually check the questions the AI generates and decide based on their accuracy and relevance.
12. **What would make a savings estimate believable?** I'd want to see how much each student interaction costs. If the tool suggests a cheaper model, I'd also want to know whether the answers are still accurate.
13. **Have you negotiated pricing?** No. My usage is too small for that.
14. **Would you give your email for a report?** Yes, if it's free. I wouldn't pay for another subscription unless I was saving a reasonable amount.
15. **Anything else I should have asked?** I'd like to know how much an app will cost before sharing it with an entire class. I don't want to receive a large bill unexpectedly.
16. **Who else should I talk to?** Other teachers who build educational apps or run AI learning.

---

## Interview 2: Tanmay Shinde, fresher full-stack developer

**Role:** Fresher full-stack developer · **Experience:** Fresher · **Date:** 2026-12-23

1. **What do you build using AI models?** I've built a chatbot and a few AI features for a web application. I mostly work with React, Node.js and APIs.
2. **Which models or providers do you use?** Mostly Gemini because the free tier is enough for most of my testing. I've also used OpenAI.
3. **How much do you spend?** Personally, almost nothing. At work, the company handles the API expenses.
4. **When did the AI bill last surprise you?** I was testing a chat bot and kept sending requests without thinking much about the token usage. I didn't realize the conversation history was getting longer with every message.
5. **Who checks the bill?** My senior developer handles that. I haven't had to manage the billing side yet.
6. **Have you tried reducing costs?** A little. I reduced the conversation history and limited the response length. My senior suggested doing that.
7. **How did you choose your current model?** I followed tutorials and tried a few models. I mainly picked one that was easy to integrate and had a free tier.
8. **Have you used caching or batch pricing?** I've used caching in normal backend development, but I haven't used it specifically for LLM APIs.
9. **Where would you accept a cheaper model?** For basic chat bots, form validation and simple text generation. I don't think every feature needs an expensive model.
10. **What would stop you from switching?** If the new model needs a lot of changes in my code, I'd avoid switching unless there's a good reason.
11. **How do you check model quality?** I test different prompts manually and see whether the responses make sense.
12. **What would make a savings estimate believable?** I'd want a simple explanation of where the savings come from. I don't have much experience with token pricing.
13. **Have you negotiated pricing?** No, I've never been involved in that.
14. **Would you give your email for a report?** Sure, but I wouldn't pay for it right now. A free tool that helps me understand API costs would be useful.
15. **Anything else I should have asked?** I'd like something that tells me how much my chatbot will cost if 1,000 people use it.
16. **Who else should I talk to?** My senior developer handles billing and would have more context.

---

## Interview 3: Priya Patil, backend developer

**Role:** Backend developer · **Experience:** 3 years · **Date:** 2026-12-23

1. **What do you build using AI models?** I work on backend services that use LLM APIs for document summaries and information extraction.
2. **Which models or providers do you use?** Mostly OpenAI, with some testing of other providers.
3. **How much do you spend?** I need to check the billing dashboard for the exact amount.
4. **When did the AI bill last surprise you?** A background job was sending the same documents more than once. We noticed it when the monthly bill went up.
5. **Who checks the bill?** I check usage during development. The team lead reviews the monthly bill.
6. **Have you tried reducing costs?** I reduced repeated requests and moved simpler tasks to a cheaper model. I tested the outputs before deploying the change.
7. **How did you choose your current model?** We started with a model the team already knew. Later, we compared cost and output quality for simpler tasks.
8. **Have you used caching or batch pricing?** We've used caching for repeated requests. Batch processing is more useful for background jobs than live requests.
9. **Where would you accept a cheaper model?** Basic extraction and classification. I'd be careful with customer-facing answers.
10. **What would stop you from switching?** Different outputs, prompt changes and the time needed for regression testing.
11. **How do you check model quality?** We run a set of sample inputs and compare accuracy, latency and failure cases.
12. **What would make a savings estimate believable?** Show the calculation, including input and output tokens, cache hits and retries. I'd also want to test it on our workload.
13. **Have you negotiated pricing?** I haven't personally negotiated pricing.
14. **Would you give your email for a report?** I'd consider a report if it explains the savings. I wouldn't share production API keys with an unknown service.
15. **Anything else I should have asked?** I'd like to see cost per feature and alerts when usage changes unexpectedly.
16. **Who else should I talk to?** The person responsible for our infrastructure budget.

---

## What we learned

This is our reading of the three interviews, not something the interviewees said.

**1. None of them is the buyer we designed for.** GTM.md targets teams spending $1k–$50k a month. Rohan spends $5–15. Tanmay spends "almost nothing" and his company pays. Priya didn't know the figure. Two of the three pointed us to the person who *does* own the budget: "my senior developer handles billing" (Tanmay) and "the person responsible for our infrastructure budget" (Priya). The people who build with LLMs and the people who pay for them are often different people. Our next interviews should be with the budget owners these three named.

**2. The surprise is always volume, never price.** Every bill story was about usage growing unexpectedly: a whole class generating questions at once, a conversation history that "was getting longer with every message", and a background job "sending the same documents more than once". Nobody was surprised by a price per token.

**3. People want a forecast before launch, not only an audit afterwards.** Rohan: "I'd like to know how much an app will cost before sharing it with an entire class." Tanmay: "how much my chatbot will cost if 1,000 people use it." Rightsize can already answer this, since it costs a described workload, but the page frames itself as cutting an existing bill.

**4. Downgrading easy tasks is accepted; customer-facing quality is the line.** All three would use a cheaper model for simple work: "mainly deal with text" (Rohan), "basic chat bots, form validation" (Tanmay), "basic extraction and classification" (Priya). Priya drew the line: "I'd be careful with customer-facing answers." This supports per-line quality bars and the extra-cautious routing on "must stay frontier" lines.

**5. Switching cost is the real objection.** Every interviewee named rewriting prompts or code, and Priya added "the time needed for regression testing". Our results show list-price savings and say "requires moving to Anthropic", but they don't estimate the effort of moving.

**6. Trust comes from showing the maths.** Priya: "Show the calculation, including input and output tokens, cache hits and retries." Tanmay: "a simple explanation of where the savings come from." Rohan wanted cost "per student interaction". The lever chart and per-line reasons cover part of this. Cost per request isn't shown yet, and retries aren't modelled.

**7. Batch pricing is little-known; caching is half-known.** Rohan "wasn't familiar with" batch pricing. Tanmay had used caching only "in normal backend development". Priya knew both, and placed batch correctly in background jobs. That's a reason to keep the levers explained in plain words on the results page.

**8. Asking for an email is fine; asking for keys is not.** All three would give an email for a free report. Priya: "I wouldn't share production API keys with an unknown service." That supports the design choice to have people describe their usage instead of connecting their accounts.

**9. Quality checks are informal.** Rohan is "not sure what benchmark to use". Tanmay tests prompts "manually". Only Priya runs a sample set. Benchmark tiers mean little to most of them, so the tier labels need a one-line explanation.

**Limits of this research.** Three interviews, all held on one day, with people the interviewer could reach directly. None of them owns a budget in Meterline's target range, so this evidence tells us about builders, not buyers.
