import { Calculator } from "@/components/calculator";
import { docUrl, SITE } from "@/lib/site";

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

export default function Home() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <p className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">{SITE.name}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">by Meterline</p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <section aria-labelledby="hero-heading" className="max-w-3xl">
          <h1 id="hero-heading" className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl">
            Find out what your LLM bill should cost.
          </h1>
          <p className="mt-4 text-lg text-slate-700 dark:text-slate-300">
            Most teams overpay by running every request on a frontier model and ignoring caching and batch discounts.
            Describe your workload and see, line by line, what a cheaper setup that still meets your quality bar would
            cost. Free, no sign-up, about two minutes.
          </p>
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

        <div className="mt-12">
          <Calculator />
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-slate-600 dark:text-slate-400 sm:px-6">
          Estimates use published list prices.{" "}
          <a className="underline hover:text-slate-900 dark:hover:text-slate-100" href={docUrl("PRICING_SOURCES.md")}>
            Pricing sources
          </a>{" "}
          ·{" "}
          <a className="underline hover:text-slate-900 dark:hover:text-slate-100" href={docUrl("MODEL_TIERS.md")}>
            How we rank models
          </a>
        </div>
      </footer>
    </>
  );
}
