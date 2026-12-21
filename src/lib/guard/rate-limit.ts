import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

export interface RateLimitRule {
  maxRequests: number;
  windowMs: number;
}

export function clientKey(headers: Headers, scope: string): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headers.get("x-real-ip")?.trim() || "unknown";
  const digest = createHash("sha256").update(ip).digest("hex").slice(0, 32);
  return `${scope}:${digest}`;
}

export async function consumeRateLimit(key: string, rule: RateLimitRule, now = new Date()): Promise<boolean> {
  const windowStart = new Date(Math.floor(now.getTime() / rule.windowMs) * rule.windowMs);
  const expired = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const [, rows] = await prisma.$transaction([
    prisma.rateLimitBucket.deleteMany({ where: { windowStart: { lt: expired } } }),
    prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimitBucket" ("key", "windowStart", "count")
      VALUES (${key}, ${windowStart}, 1)
      ON CONFLICT ("key", "windowStart") DO UPDATE SET "count" = "RateLimitBucket"."count" + 1
      RETURNING "count"`,
  ]);

  return (rows[0]?.count ?? Number.POSITIVE_INFINITY) <= rule.maxRequests;
}
