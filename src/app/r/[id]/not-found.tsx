import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function ReportNotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">We couldn&apos;t find that report</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">The link may be mistyped. You can run your own numbers in about two minutes.</p>
        <Link href="/" prefetch={false} className="mt-6 inline-block rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
          Check my numbers
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
