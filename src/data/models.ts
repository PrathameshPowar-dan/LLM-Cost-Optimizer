import { TASK_TYPES, type Provider, type TaskType } from "@/types/workload";

export type QualityTier = "frontier" | "strong" | "basic";
export type ModelSize = "flagship" | "mid" | "small";

export interface CachePricing {
  writePerMTok: number;
  readPerMTok: number;
  storagePerMTokHour?: number;
}

export interface BatchPricing {
  discount: number;
  stacksWithCache: boolean;
  label: "batch" | "off-peak";
}

export interface LongContextPricing {
  aboveInputTokens: number;
  inputPerMTok: number;
  outputPerMTok: number;
  cache: CachePricing | null;
}

export interface Benchmark {
  intelligenceIndex: number | null;
  sourceUrl: string;
}

export interface ModelSpec {
  id: string;
  provider: Provider;
  displayName: string;
  size: ModelSize;
  inputPerMTok: number;
  outputPerMTok: number;
  cache: CachePricing | null;
  batch: BatchPricing | null;
  longContext?: LongContextPricing;
  benchmark: Benchmark;
  qualityTiers: Record<TaskType, QualityTier>;
  pricingSourceUrl: string;
  priceCheckedOn: string;
}

export interface ProviderInfo {
  id: Provider;
  displayName: string;
  pricingUrl: string;
}

export const PROVIDER_INFO: Record<Provider, ProviderInfo> = {
  openai: {
    id: "openai",
    displayName: "OpenAI",
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
  },
  anthropic: {
    id: "anthropic",
    displayName: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
  },
  google: {
    id: "google",
    displayName: "Google Gemini",
    pricingUrl: "https://aistudio.google.com/docs/pricing",
  },
  mistral: {
    id: "mistral",
    displayName: "Mistral",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
  },
  deepseek: {
    id: "deepseek",
    displayName: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
  },
  groq: {
    id: "groq",
    displayName: "Groq (open-weight)",
    pricingUrl: "https://console.groq.com/docs/models",
  },
};

export const CHECKED_ON = "2026-12-20";

export const EASY_TASKS: readonly TaskType[] = ["classification_extraction", "summarisation"];

export const TIER_THRESHOLDS = {
  general: { frontier: 50, strong: 30 },
  easy: { frontier: 40, strong: 20 },
} as const;

function tierFor(index: number | null, task: TaskType): QualityTier {
  if (index === null) return "basic";
  const bar = EASY_TASKS.includes(task) ? TIER_THRESHOLDS.easy : TIER_THRESHOLDS.general;
  if (index >= bar.frontier) return "frontier";
  if (index >= bar.strong) return "strong";
  return "basic";
}

export function tiersFromIndex(
  index: number | null,
  overrides: Partial<Record<TaskType, QualityTier>> = {},
): Record<TaskType, QualityTier> {
  const tiers = Object.fromEntries(TASK_TYPES.map((task) => [task, tierFor(index, task)])) as Record<
    TaskType,
    QualityTier
  >;
  return { ...tiers, ...overrides };
}

const HALF_PRICE_BATCH: BatchPricing = { discount: 0.5, stacksWithCache: true, label: "batch" };
const HALF_PRICE_BATCH_NO_STACK: BatchPricing = { discount: 0.5, stacksWithCache: false, label: "batch" };
const DEEPSEEK_OFF_PEAK: BatchPricing = { discount: 0.5, stacksWithCache: true, label: "off-peak" };

const AA = "https://artificialanalysis.ai/models";

type ModelInput = Omit<ModelSpec, "pricingSourceUrl" | "priceCheckedOn" | "qualityTiers"> & {
  tierOverrides?: Partial<Record<TaskType, QualityTier>>;
};

function model({ tierOverrides, ...spec }: ModelInput): ModelSpec {
  return {
    ...spec,
    qualityTiers: tiersFromIndex(spec.benchmark.intelligenceIndex, tierOverrides),
    pricingSourceUrl: PROVIDER_INFO[spec.provider].pricingUrl,
    priceCheckedOn: CHECKED_ON,
  };
}

export const MODELS: readonly ModelSpec[] = [
  model({
    id: "gpt-6.3-astra",
    provider: "openai",
    displayName: "GPT-6.3 Astra",
    size: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cache: { writePerMTok: 10, readPerMTok: 0.4 },
    batch: HALF_PRICE_BATCH,
    longContext: {
      aboveInputTokens: 272_000,
      inputPerMTok: 16,
      outputPerMTok: 60,
      cache: { writePerMTok: 20, readPerMTok: 0.8 },
    },
    benchmark: { intelligenceIndex: 61, sourceUrl: "https://artificialanalysis.ai/leaderboards/models" },
  }),
  model({
    id: "gpt-6.2-sol",
    provider: "openai",
    displayName: "GPT-6.2 Sol",
    size: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cache: { writePerMTok: 2.5, readPerMTok: 0.1 },
    batch: HALF_PRICE_BATCH,
    longContext: {
      aboveInputTokens: 272_000,
      inputPerMTok: 4,
      outputPerMTok: 15,
      cache: { writePerMTok: 5, readPerMTok: 0.2 },
    },
    benchmark: { intelligenceIndex: 54, sourceUrl: `${AA}/gpt-6-2-sol` },
  }),
  model({
    id: "gpt-6.1-terra",
    provider: "openai",
    displayName: "GPT-6.1 Terra",
    size: "mid",
    inputPerMTok: 1,
    outputPerMTok: 5,
    cache: { writePerMTok: 1.25, readPerMTok: 0.05 },
    batch: HALF_PRICE_BATCH,
    longContext: {
      aboveInputTokens: 272_000,
      inputPerMTok: 2,
      outputPerMTok: 7.5,
      cache: { writePerMTok: 2.5, readPerMTok: 0.1 },
    },
    benchmark: { intelligenceIndex: 47, sourceUrl: `${AA}/gpt-6-1-terra` },
  }),
  model({
    id: "gpt-6-luna",
    provider: "openai",
    displayName: "GPT-6 Luna",
    size: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cache: { writePerMTok: 0.125, readPerMTok: 0.01 },
    batch: HALF_PRICE_BATCH,
    longContext: {
      aboveInputTokens: 272_000,
      inputPerMTok: 0.2,
      outputPerMTok: 0.75,
      cache: { writePerMTok: 0.25, readPerMTok: 0.02 },
    },
    benchmark: { intelligenceIndex: 24, sourceUrl: `${AA}/gpt-6-luna` },
  }),

  model({
    id: "claude-fable-5-2",
    provider: "anthropic",
    displayName: "Claude Fable 5.2",
    size: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cache: { writePerMTok: 10, readPerMTok: 0.2 },
    batch: HALF_PRICE_BATCH,
    benchmark: { intelligenceIndex: 62, sourceUrl: "https://artificialanalysis.ai/leaderboards/models" },
  }),
  model({
    id: "claude-opus-5-5",
    provider: "anthropic",
    displayName: "Claude Opus 5.5",
    size: "flagship",
    inputPerMTok: 4,
    outputPerMTok: 20,
    cache: { writePerMTok: 5, readPerMTok: 0.2 },
    batch: HALF_PRICE_BATCH,
    benchmark: { intelligenceIndex: 55, sourceUrl: "https://artificialanalysis.ai/leaderboards/models" },
  }),
  model({
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    displayName: "Claude Sonnet 5.5",
    size: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cache: { writePerMTok: 2.5, readPerMTok: 0.1 },
    batch: HALF_PRICE_BATCH,
    benchmark: { intelligenceIndex: 52, sourceUrl: "https://artificialanalysis.ai/leaderboards/models" },
  }),
  model({
    id: "claude-haiku-5-5",
    provider: "anthropic",
    displayName: "Claude Haiku 5.5",
    size: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cache: { writePerMTok: 0.125, readPerMTok: 0.01 },
    batch: HALF_PRICE_BATCH,
    longContext: {
      aboveInputTokens: 100_000,
      inputPerMTok: 0.5,
      outputPerMTok: 2.5,
      cache: { writePerMTok: 0.625, readPerMTok: 0.05 },
    },
    benchmark: { intelligenceIndex: 34, sourceUrl: `${AA}/claude-haiku-5-5` },
  }),

  model({
    id: "gemini-4-carbon",
    provider: "google",
    displayName: "Gemini 4 Carbon",
    size: "flagship",
    inputPerMTok: 4,
    outputPerMTok: 20,
    cache: { writePerMTok: 5, readPerMTok: 0.2 },
    batch: HALF_PRICE_BATCH,
    benchmark: { intelligenceIndex: 55, sourceUrl: "https://artificialanalysis.ai/leaderboards/models" },
  }),
  model({
    id: "gemini-helium",
    provider: "google",
    displayName: "Gemini Helium",
    size: "mid",
    inputPerMTok: 1.5,
    outputPerMTok: 7.5,
    cache: { writePerMTok: 1.5, readPerMTok: 0.075 },
    batch: HALF_PRICE_BATCH,
    benchmark: { intelligenceIndex: 55, sourceUrl: `${AA}/gemini-helium` },
  }),
  model({
    id: "gemini-3.5-flash-lite",
    provider: "google",
    displayName: "Gemini 3.5 Flash-Lite",
    size: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 2.5,
    cache: { writePerMTok: 0.3, readPerMTok: 0.03, storagePerMTokHour: 1 },
    batch: HALF_PRICE_BATCH,
    benchmark: { intelligenceIndex: null, sourceUrl: `${AA}/gemini-3-5-flash-lite` },
    tierOverrides: { classification_extraction: "strong" },
  }),

  model({
    id: "mistral-large-4-0",
    provider: "mistral",
    displayName: "Mistral Large 4",
    size: "flagship",
    inputPerMTok: 0.7,
    outputPerMTok: 2.1,
    cache: { writePerMTok: 0.7, readPerMTok: 0.07 },
    batch: HALF_PRICE_BATCH_NO_STACK,
    benchmark: { intelligenceIndex: 24, sourceUrl: `${AA}/mistral-large-4` },
  }),
  model({
    id: "mistral-small-4-0-26-03",
    provider: "mistral",
    displayName: "Mistral Small 4",
    size: "mid",
    inputPerMTok: 0.15,
    outputPerMTok: 0.6,
    cache: null,
    batch: HALF_PRICE_BATCH_NO_STACK,
    benchmark: { intelligenceIndex: null, sourceUrl: `${AA}/mistral-small-4` },
  }),
  model({
    id: "ministral-3-3b-25-12",
    provider: "mistral",
    displayName: "Ministral 3 (3B)",
    size: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.1,
    cache: null,
    batch: HALF_PRICE_BATCH_NO_STACK,
    benchmark: { intelligenceIndex: null, sourceUrl: `${AA}/ministral-3-3b` },
  }),

  model({
    id: "deepseek-v4-pro",
    provider: "deepseek",
    displayName: "DeepSeek V4 Pro",
    size: "flagship",
    inputPerMTok: 1.32,
    outputPerMTok: 3.96,
    cache: { writePerMTok: 1.32, readPerMTok: 0.044 },
    batch: DEEPSEEK_OFF_PEAK,
    benchmark: { intelligenceIndex: null, sourceUrl: "https://arena.ai/leaderboard/text" },
    tierOverrides: {
      chat: "strong",
      classification_extraction: "strong",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic_multistep: "strong",
    },
  }),
  model({
    id: "deepseek-flash",
    provider: "deepseek",
    displayName: "DeepSeek V4.1 Flash",
    size: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 1.2,
    cache: { writePerMTok: 0.3, readPerMTok: 0.006 },
    batch: DEEPSEEK_OFF_PEAK,
    benchmark: { intelligenceIndex: 38, sourceUrl: `${AA}/deepseek-v4-1-flash` },
  }),

  model({
    id: "openai/gpt-oss-120b",
    provider: "groq",
    displayName: "gpt-oss-120b on Groq",
    size: "flagship",
    inputPerMTok: 0.33,
    outputPerMTok: 0.71,
    cache: { writePerMTok: 0.33, readPerMTok: 0.165 },
    batch: HALF_PRICE_BATCH_NO_STACK,
    benchmark: { intelligenceIndex: null, sourceUrl: `${AA}/gpt-oss-120b` },
  }),
  model({
    id: "openai/gpt-oss-20b",
    provider: "groq",
    displayName: "gpt-oss-20b on Groq",
    size: "small",
    inputPerMTok: 0.17,
    outputPerMTok: 0.36,
    cache: { writePerMTok: 0.17, readPerMTok: 0.085 },
    batch: HALF_PRICE_BATCH_NO_STACK,
    benchmark: { intelligenceIndex: null, sourceUrl: `${AA}/gpt-oss-20b` },
  }),
];

const MODELS_BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelSpec | undefined {
  return MODELS_BY_ID.get(id);
}

export function getModelsByProvider(provider: Provider): ModelSpec[] {
  return MODELS.filter((m) => m.provider === provider);
}
