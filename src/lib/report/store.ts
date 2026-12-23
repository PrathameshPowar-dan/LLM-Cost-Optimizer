import "server-only";
import { cacheLife } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import type { WorkloadResult } from "@/lib/engine/types";
import type { ReportSummary } from "@/lib/lead/run";
import type { Workload } from "@/types/workload";
import { isReportId } from "./id";
import { toPublicResult, type PublicReport } from "./public";

export async function saveReport(workload: Workload, result: WorkloadResult): Promise<string> {
  const report = await prisma.report.create({
    data: {
      workload: workload as unknown as Prisma.InputJsonValue,
      results: result as unknown as Prisma.InputJsonValue,
      totalMonthlySavings: result.totals.monthlySavings.toFixed(2),
    },
    select: { id: true },
  });
  return report.id;
}

export async function findReportSummary(id: string): Promise<ReportSummary | null> {
  const report = await prisma.report.findUnique({ where: { id }, select: { id: true, results: true } });
  if (!report) return null;
  const { totals } = report.results as unknown as WorkloadResult;
  return {
    id: report.id,
    currentMonthly: totals.currentMonthly,
    optimizedMonthly: totals.optimizedMonthly,
    annualSavings: totals.annualSavings,
  };
}

export async function getPublicReport(id: string): Promise<PublicReport | null> {
  "use cache";
  cacheLife("max");
  if (!isReportId(id)) return null;
  const report = await prisma.report.findUnique({
    where: { id },
    select: { id: true, results: true, createdAt: true },
  });
  if (!report) return null;
  return {
    id: report.id,
    createdAt: report.createdAt.toISOString(),
    result: toPublicResult(report.results as unknown as WorkloadResult),
  };
}
