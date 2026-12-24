import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ResultsView } from "@/components/results-view";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { formatUsd } from "@/lib/format";
import { getPublicReport } from "@/lib/report/store";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) return { title: `Report not found · ${SITE.name}`, robots: { index: false } };

  const { totals } = report.result;
  const title = `${formatUsd(totals.annualSavings)} a year in LLM savings · ${SITE.name}`;
  const description = `This workload costs ${formatUsd(totals.currentMonthly)} a month today and ${formatUsd(totals.optimizedMonthly)} after the recommended changes. See the line-by-line breakdown.`;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "article", url: `/r/${report.id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function ReportContent({ params }: Pick<PageProps<"/r/[id]">, "params">) {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) notFound();

  const created = new Date(report.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <>
      <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
        Shared {SITE.name} report · created {created} with list prices at that date
      </p>
      <ResultsView result={report.result} heading="Savings this workload could make" headingLevel="h1" />
      <TryItYourself />
    </>
  );
}

function TryItYourself() {
  return (
    <aside className="mt-10 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">What would your LLM bill look like?</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Describe your workload in plain English and get the same breakdown in about two minutes. No sign-up.
      </p>
      <Link
        href="/"
        prefetch={false}
        className="mt-4 inline-block rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
      >
        Check my numbers
      </Link>
    </aside>
  );
}

function ReportSkeleton() {
  return (
    <div className="min-h-screen animate-pulse space-y-4" aria-busy="true" aria-label="Loading report">
      <div className="h-8 w-48 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-14 w-72 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

export default function ReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <Suspense fallback={<ReportSkeleton />}>
          <ReportContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
