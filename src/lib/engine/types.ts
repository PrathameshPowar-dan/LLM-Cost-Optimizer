import type { Provider, QualityRequirement, TaskType } from "@/types/workload";
import type { QualityTier } from "@/data/models";

export const LEVER_ORDER = ["downgrade", "routing", "caching", "batch", "meterline"] as const;

export type LeverKey = (typeof LEVER_ORDER)[number];

export type LeverSavings = Record<LeverKey, number>;

export interface ModelOption {
  modelId: string;
  displayName: string;
  provider: Provider;
  tier: QualityTier;
  listMonthlyCost: number;
  optimizedMonthlyCost: number;
  isCurrent: boolean;
  tradeOff: string;
}

export interface RoutingPlan {
  modelId: string;
  displayName: string;
  share: number;
}

export interface LineVolume {
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  repeatedPrefixShare: number;
  batchableShare: number;
}

export interface LineResult {
  lineId: string;
  label?: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  volume: LineVolume;
  currentModelId: string;
  currentModelName: string;
  currentMonthly: number;
  recommendedModelId: string;
  recommendedModelName: string;
  recommendedTier: QualityTier;
  routing: RoutingPlan | null;
  optimizedMonthly: number;
  withMeterlineMonthly: number;
  levers: LeverSavings;
  reason: string;
  options: ModelOption[];
}

export type SavingsVerdict = "high" | "moderate" | "low";

export interface WorkloadTotals {
  currentMonthly: number;
  optimizedMonthly: number;
  withMeterlineMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  annualSavingsWithMeterline: number;
  levers: LeverSavings;
}

export interface WorkloadResult {
  lines: LineResult[];
  totals: WorkloadTotals;
  verdict: SavingsVerdict;
}
