import Link from "next/link";
import { docUrl, SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" prefetch={false} className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {SITE.name}
        </Link>
        <p className="text-sm text-slate-600 dark:text-slate-400">by Meterline</p>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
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
  );
}
