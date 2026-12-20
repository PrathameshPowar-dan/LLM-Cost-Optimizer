import type { CachePricing, ModelSpec } from "@/data/models";
import type { WorkloadLine } from "@/types/workload";
import {
  CACHE_WINDOWS_PER_MONTH,
  HOURS_PER_MONTH,
  MIN_CACHEABLE_PREFIX_TOKENS,
  TOKENS_PER_MTOK,
} from "./assumptions";

export interface EffectivePrices {
  inputPerMTok: number;
  outputPerMTok: number;
  cache: CachePricing | null;
}

export interface AllocationCost {
  base: number;
  cached: number;
  batched: number;
}

export type LineShape = Pick<
  WorkloadLine,
  "monthlyRequests" | "avgInputTokens" | "avgOutputTokens" | "repeatedPrefixShare" | "batchableShare"
>;

export function effectivePrices(model: ModelSpec, avgInputTokens: number): EffectivePrices {
  const long = model.longContext;
  if (long && avgInputTokens > long.aboveInputTokens) {
    return { inputPerMTok: long.inputPerMTok, outputPerMTok: long.outputPerMTok, cache: long.cache };
  }
  return { inputPerMTok: model.inputPerMTok, outputPerMTok: model.outputPerMTok, cache: model.cache };
}

function listCost(prices: EffectivePrices, requests: number, line: LineShape): number {
  const perRequest = line.avgInputTokens * prices.inputPerMTok + line.avgOutputTokens * prices.outputPerMTok;
  return (requests * perRequest) / TOKENS_PER_MTOK;
}

function cachedCost(prices: EffectivePrices, requests: number, line: LineShape, base: number): number {
  const prefixTokens = line.avgInputTokens * line.repeatedPrefixShare;
  const cache = prices.cache;
  if (!cache || requests === 0 || prefixTokens < MIN_CACHEABLE_PREFIX_TOKENS) {
    return base;
  }

  const writes = Math.min(requests, CACHE_WINDOWS_PER_MONTH);
  const reads = requests - writes;
  const uncachedInput = requests * (line.avgInputTokens - prefixTokens) * prices.inputPerMTok;
  const prefixInput = prefixTokens * (writes * cache.writePerMTok + reads * cache.readPerMTok);
  const output = requests * line.avgOutputTokens * prices.outputPerMTok;
  const storage = (cache.storagePerMTokHour ?? 0) * prefixTokens * HOURS_PER_MONTH;

  const withCache = (uncachedInput + prefixInput + output + storage) / TOKENS_PER_MTOK;
  return Math.min(withCache, base);
}

function batchedCost(model: ModelSpec, line: LineShape, base: number, cached: number): number {
  const batch = model.batch;
  if (!batch || line.batchableShare === 0) {
    return cached;
  }
  const share = line.batchableShare;
  const batchedPortion = batch.stacksWithCache
    ? cached * (1 - batch.discount)
    : Math.min(cached, base * (1 - batch.discount));
  return (1 - share) * cached + share * batchedPortion;
}

export function allocationCost(model: ModelSpec, line: LineShape, requestShare: number): AllocationCost {
  const prices = effectivePrices(model, line.avgInputTokens);
  const requests = line.monthlyRequests * requestShare;
  const base = listCost(prices, requests, line);
  const cached = cachedCost(prices, requests, line, base);
  const batched = batchedCost(model, line, base, cached);
  return { base, cached, batched };
}
