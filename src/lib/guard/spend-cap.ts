import "server-only";
import { prisma } from "@/lib/db";

function utcDay(now: Date): string {
  return now.toISOString().slice(0, 10);
}

export async function reserveDailySpend(amountUsd: number, capUsd: number, now = new Date()): Promise<boolean> {
  const day = utcDay(now);
  await prisma.$executeRaw`
    INSERT INTO "DailyUsage" ("date", "totalSpendUsd", "requestCount", "updatedAt")
    VALUES (${day}::date, 0, 0, NOW())
    ON CONFLICT ("date") DO NOTHING`;

  const updated = await prisma.$executeRaw`
    UPDATE "DailyUsage"
    SET "totalSpendUsd" = "totalSpendUsd" + ${amountUsd},
        "requestCount" = "requestCount" + 1,
        "updatedAt" = NOW()
    WHERE "date" = ${day}::date AND "totalSpendUsd" + ${amountUsd} <= ${capUsd}`;

  return updated === 1;
}

export async function settleDailySpend(reservedUsd: number, actualUsd: number, now = new Date()): Promise<void> {
  const adjustment = actualUsd - reservedUsd;
  if (adjustment === 0) return;
  await prisma.$executeRaw`
    UPDATE "DailyUsage"
    SET "totalSpendUsd" = GREATEST("totalSpendUsd" + ${adjustment}, 0), "updatedAt" = NOW()
    WHERE "date" = ${utcDay(now)}::date`;
}
