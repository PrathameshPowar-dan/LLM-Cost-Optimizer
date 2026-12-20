import type { QualityRequirement, TaskType } from "@/types/workload";
import type { QualityTier } from "@/data/models";

export const TOKENS_PER_MTOK = 1_000_000;

export const HOURS_PER_MONTH = 720;

export const CACHE_WINDOW_MINUTES = 5;

export const CACHE_WINDOWS_PER_MONTH = (HOURS_PER_MONTH * 60) / CACHE_WINDOW_MINUTES;

export const MIN_CACHEABLE_PREFIX_TOKENS = 1_024;

export const METERLINE_DISCOUNT = 0.2;

export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  chat: 0.3,
  classification_extraction: 0.5,
  summarisation: 0.3,
  code_generation: 0.2,
  rag_qa: 0.3,
  agentic_multistep: 0.1,
};

export const ROUTING_MIN_TIER: QualityTier = "strong";

export const SAVINGS_THRESHOLDS = {
  highMonthlyUsd: 1_000,
  lowMonthlyUsd: 50,
} as const;

const TIER_RANK: Record<QualityTier, number> = { basic: 0, strong: 1, frontier: 2 };

const REQUIRED_TIER: Record<QualityRequirement, QualityTier> = {
  frontier: "frontier",
  good_enough: "strong",
  cheapest: "basic",
};

export function tierMeets(tier: QualityTier, minimum: QualityTier): boolean {
  return TIER_RANK[tier] >= TIER_RANK[minimum];
}

export function requiredTier(requirement: QualityRequirement): QualityTier {
  return REQUIRED_TIER[requirement];
}
