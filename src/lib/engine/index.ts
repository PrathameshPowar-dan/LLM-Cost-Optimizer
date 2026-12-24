import { MODELS, PROVIDER_INFO, getModel, type ModelSpec, type QualityTier } from "@/data/models";
import type { QualityRequirement, TaskType, Workload, WorkloadLine } from "@/types/workload";
import {
  METERLINE_DISCOUNT,
  ROUTING_EASY_SHARE,
  ROUTING_MIN_TIER,
  SAVINGS_THRESHOLDS,
  requiredTier,
  tierMeets,
} from "./assumptions";
import { allocationCost, type AllocationCost } from "./pricing";
import {
  LEVER_ORDER,
  type LeverSavings,
  type LineResult,
  type ModelOption,
  type RoutingPlan,
  type SavingsVerdict,
  type WorkloadResult,
} from "./types";

export * from "./types";

const TASK_LABELS: Record<TaskType, string> = {
  chat: "chat",
  classification_extraction: "classification/extraction",
  summarisation: "summarisation",
  code_generation: "code generation",
  rag_qa: "RAG/Q&A",
  agentic_multistep: "agentic/multi-step work",
};

const REQUIREMENT_LABELS: Record<QualityRequirement, string> = {
  frontier: "must stay frontier",
  good_enough: "good enough is fine",
  cheapest: "cheapest that works",
};

export class UnknownModelError extends Error {
  constructor(modelId: string) {
    super(`Unknown model: ${modelId}`);
    this.name = "UnknownModelError";
  }
}

interface Allocation {
  model: ModelSpec;
  share: number;
  cost: AllocationCost;
}

interface RankedModel {
  model: ModelSpec;
  cost: AllocationCost;
}

function emptyLevers(): LeverSavings {
  return { downgrade: 0, routing: 0, caching: 0, batch: 0, meterline: 0 };
}

function rankModels(candidates: ModelSpec[], line: WorkloadLine): RankedModel[] {
  return candidates
    .map((model) => ({ model, cost: allocationCost(model, line, 1) }))
    .sort(
      (a, b) =>
        a.cost.batched - b.cost.batched ||
        Number(b.model.id === line.modelId) - Number(a.model.id === line.modelId) ||
        a.model.id.localeCompare(b.model.id),
    );
}

function eligibleModels(task: TaskType, minimum: QualityTier): ModelSpec[] {
  return MODELS.filter((m) => tierMeets(m.qualityTiers[task], minimum));
}

function planRouting(line: WorkloadLine, primary: RankedModel): Allocation[] | null {
  if (line.qualityRequirement !== "frontier") {
    return null;
  }
  const share = ROUTING_EASY_SHARE[line.taskType];
  const router = rankModels(
    eligibleModels(line.taskType, ROUTING_MIN_TIER).filter((m) => m.id !== primary.model.id),
    line,
  )[0];
  if (!router || router.cost.batched >= primary.cost.batched) {
    return null;
  }

  const allocations: Allocation[] = [
    { model: primary.model, share: 1 - share, cost: allocationCost(primary.model, line, 1 - share) },
    { model: router.model, share, cost: allocationCost(router.model, line, share) },
  ];
  const blended = allocations.reduce((sum, a) => sum + a.cost.batched, 0);
  return blended < primary.cost.batched ? allocations : null;
}

function tradeOff(option: ModelSpec, current: ModelSpec, task: TaskType): string {
  const tier = option.qualityTiers[task];
  if (option.id === current.id) {
    return `Your current model (${tier} tier); no migration needed.`;
  }
  const switching =
    option.provider === current.provider
      ? "same provider, swap the model ID"
      : `requires moving to ${PROVIDER_INFO[option.provider].displayName}`;
  const caching = option.cache ? "" : "; no prompt-caching discount";
  return `${tier[0].toUpperCase()}${tier.slice(1)} tier for ${TASK_LABELS[task]}; ${switching}${caching}.`;
}

function percentCheaper(from: number, to: number): number {
  return from > 0 ? Math.round(((from - to) / from) * 100) : 0;
}

function buildReason(
  line: WorkloadLine,
  current: ModelSpec,
  primary: ModelSpec,
  routing: RoutingPlan | null,
  levers: LeverSavings,
  currentBase: number,
  primaryBase: number,
): string {
  const task = TASK_LABELS[line.taskType];
  const requirement = REQUIREMENT_LABELS[line.qualityRequirement];
  const routeClause = routing
    ? ` and route an estimated ${Math.round(routing.share * 100)}% of easy requests to ${routing.displayName}`
    : "";

  if (primary.id !== current.id) {
    const tier = primary.qualityTiers[line.taskType];
    const pct = percentCheaper(currentBase, primaryBase);
    const priceClause = pct > 0 ? `, at ${pct}% lower list price` : ", unlocking cheaper caching and batch pricing";
    return `Switch to ${primary.displayName}${routeClause}: it is ${tier} tier for ${task}, which meets "${requirement}"${priceClause}.`;
  }
  if (routing) {
    return `Keep ${current.displayName} for hard requests${routeClause}, since "${requirement}" rules out a full downgrade.`;
  }
  const pricingLevers = levers.caching + levers.batch > 0 ? "; the savings come from caching and batch pricing" : "";
  return `${current.displayName} is already the cheapest model that meets "${requirement}" for ${task}${pricingLevers}.`;
}

export function analyzeLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  if (!current) {
    throw new UnknownModelError(line.modelId);
  }

  const eligible = eligibleModels(line.taskType, requiredTier(line.qualityRequirement));
  const pool = eligible.some((m) => m.id === current.id) ? eligible : [...eligible, current];
  const ranked = rankModels(pool, line);
  const primary = ranked[0];
  const currentCost = allocationCost(current, line, 1);

  const routedAllocations = planRouting(line, primary);
  const allocations: Allocation[] = routedAllocations ?? [{ model: primary.model, share: 1, cost: primary.cost }];
  const routerAllocation = routedAllocations?.[1];
  const routing: RoutingPlan | null = routerAllocation
    ? { modelId: routerAllocation.model.id, displayName: routerAllocation.model.displayName, share: routerAllocation.share }
    : null;

  const sum = (pick: (c: AllocationCost) => number) => allocations.reduce((total, a) => total + pick(a.cost), 0);
  const afterDowngrade = primary.cost.base;
  const afterRouting = sum((c) => c.base);
  const afterCaching = sum((c) => c.cached);
  const afterBatch = sum((c) => c.batched);
  const meterline = afterBatch * METERLINE_DISCOUNT;

  const levers: LeverSavings = {
    downgrade: currentCost.base - afterDowngrade,
    routing: afterDowngrade - afterRouting,
    caching: afterRouting - afterCaching,
    batch: afterCaching - afterBatch,
    meterline,
  };

  const options: ModelOption[] = ranked.slice(0, 3).map(({ model, cost }) => ({
    modelId: model.id,
    displayName: model.displayName,
    provider: model.provider,
    tier: model.qualityTiers[line.taskType],
    listMonthlyCost: cost.base,
    optimizedMonthlyCost: cost.batched,
    isCurrent: model.id === current.id,
    tradeOff: tradeOff(model, current, line.taskType),
  }));

  return {
    lineId: line.id,
    label: line.label,
    taskType: line.taskType,
    qualityRequirement: line.qualityRequirement,
    volume: {
      monthlyRequests: line.monthlyRequests,
      avgInputTokens: line.avgInputTokens,
      avgOutputTokens: line.avgOutputTokens,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchableShare: line.batchableShare,
    },
    currentModelId: current.id,
    currentModelName: current.displayName,
    currentMonthly: currentCost.base,
    recommendedModelId: primary.model.id,
    recommendedModelName: primary.model.displayName,
    recommendedTier: primary.model.qualityTiers[line.taskType],
    routing,
    optimizedMonthly: afterBatch,
    withMeterlineMonthly: afterBatch - meterline,
    levers,
    reason: buildReason(line, current, primary.model, routing, levers, currentCost.base, afterDowngrade),
    options,
  };
}

function verdictFor(monthlySavings: number): SavingsVerdict {
  if (monthlySavings > SAVINGS_THRESHOLDS.highMonthlyUsd) return "high";
  if (monthlySavings < SAVINGS_THRESHOLDS.lowMonthlyUsd) return "low";
  return "moderate";
}

export function analyzeWorkload(workload: Workload): WorkloadResult {
  const lines = workload.lines.map(analyzeLine);
  const levers = emptyLevers();
  for (const line of lines) {
    for (const key of LEVER_ORDER) {
      levers[key] += line.levers[key];
    }
  }

  const currentMonthly = lines.reduce((sum, l) => sum + l.currentMonthly, 0);
  const optimizedMonthly = lines.reduce((sum, l) => sum + l.optimizedMonthly, 0);
  const withMeterlineMonthly = lines.reduce((sum, l) => sum + l.withMeterlineMonthly, 0);
  const monthlySavings = currentMonthly - optimizedMonthly;

  return {
    lines,
    totals: {
      currentMonthly,
      optimizedMonthly,
      withMeterlineMonthly,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      annualSavingsWithMeterline: (currentMonthly - withMeterlineMonthly) * 12,
      levers,
    },
    verdict: verdictFor(monthlySavings),
  };
}
