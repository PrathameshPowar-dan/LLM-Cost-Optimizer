import { Calculator } from "@/components/calculator";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { CHECKED_ON } from "@/data/models";
import { docUrl } from "@/lib/site";

const STEPS = [
  {
    title: "Describe it, or fill it in",
    body: "Tell us which models you call, for what, and roughly how often. Plain English works; so does the form.",
  },
  {
    title: "We match your quality bar",
    body: "Each line is checked against 18 models from six providers, ranked by published benchmark tier, at today's list prices.",
  },
  {
    title: "See every lever, counted once",
    body: "Model switch, routing, prompt caching and batch pricing are applied in order, so the savings add up exactly.",
  },
];

const checkedOn = new Date(`${CHECKED_ON}T00:00:00Z`).toLocaleDateString("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const FAQ: { question: string; answer: React.ReactNode }[] = [
  {
    question: "Is my data stored?",
    answer: (
      <>
        Not while you calculate: the form is saved only in your browser, and the maths runs there too. If you use the
        plain-English box, your text is sent to Google&apos;s Gemini API to fill in the form; we don&apos;t keep it. A
        report is saved only when you share it or ask for it by email. Your email and company name are kept for
        follow-up and never appear on a shared report.
      </>
    ),
  },
  {
    question: "How accurate is this?",
    answer: (
      <>
        The prices are each provider&apos;s official list prices, checked on {checkedOn}, and every one links to its
        source in{" "}
        <a className="underline" href={docUrl("PRICING_SOURCES.md")}>
          our pricing sources
        </a>
        . The maths is plain code, not AI, so the same inputs always give the same answer. The estimate is only as good
        as your volumes and token counts, and it doesn&apos;t include negotiated discounts, retries or the effort of
        switching. Test a recommended model on your own prompts before you move.
      </>
    ),
  },
  {
    question: "How do you decide a cheaper model is good enough?",
    answer: (
      <>
        Each model gets a quality tier per task type from published benchmark scores, with a lower bar for simple jobs
        like classification. We never recommend a model below the tier you choose. The rules and sources are in{" "}
        <a className="underline" href={docUrl("MODEL_TIERS.md")}>
          how we rank models
        </a>
        .
      </>
    ),
  },
  {
    question: "I haven't launched yet and don't know my token counts. Can I still use it?",
    answer:
      "Yes. Describe what you plan to build and how many people will use it, and the parser estimates token counts and volumes, marking every guess so you can adjust it. It's a quick way to see what a launch will cost before you share an app with a whole class or a thousand users.",
  },
  {
    question: "Why is this free?",
    answer:
      "Rightsize is built by Meterline, which sells discounted committed capacity for LLM APIs. Teams with large bills are who Meterline talks to, so for big savings we offer a call. For small savings we tell you not to bother, and the headline figure never includes Meterline's discount.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <section aria-labelledby="hero-heading" className="max-w-3xl">
          <h1 id="hero-heading" className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl">
            Find out what your LLM bill should cost.
          </h1>
          <p className="mt-4 text-lg text-slate-700 dark:text-slate-300">
            See which cheaper models meet your quality bar, which caching and batch discounts you&apos;re missing, and
            what you&apos;d save. Free, no sign-up.
          </p>
          <a
            href="#calculator"
            className="mt-6 inline-block rounded-md bg-blue-700 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            Check my LLM bill
          </a>
        </section>

        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Step {i + 1}</p>
              <h2 className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{step.title}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{step.body}</p>
            </li>
          ))}
        </ol>

        <div id="calculator" className="mt-12 scroll-mt-6">
          <Calculator />
        </div>

        <section aria-labelledby="faq-heading" className="mt-16 max-w-3xl">
          <h2 id="faq-heading" className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Questions
          </h2>
          <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {FAQ.map(({ question, answer }) => (
              <details key={question} className="group py-4">
                <summary className="cursor-pointer list-none font-medium text-slate-900 marker:hidden dark:text-slate-100">
                  <span className="flex items-start justify-between gap-4">
                    {question}
                    <span aria-hidden="true" className="text-slate-500 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
