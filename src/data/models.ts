import type { Provider, TaskType } from "@/types/workload";

export type QualityTier = "frontier" | "strong" | "basic";
export type ModelSize = "flagship" | "mid" | "small";

export interface CachePricing {
  writePerMTok: number;
  readPerMTok: number;
}

export interface ModelSpec {
  id: string;
  provider: Provider;
  displayName: string;
  size: ModelSize;
  inputPerMTok: number;
  outputPerMTok: number;
  cache: CachePricing | null;
  batchDiscount: number | null;
  qualityTiers: Record<TaskType, QualityTier>;
  pricingSourceUrl: string;
  priceCheckedOn: string | null;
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
    pricingUrl: "https://openai.com/api/pricing/",
  },
  anthropic: {
    id: "anthropic",
    displayName: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
  },
  google: {
    id: "google",
    displayName: "Google Gemini",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  },
  mistral: {
    id: "mistral",
    displayName: "Mistral",
    pricingUrl: "https://mistral.ai/pricing#api-pricing",
  },
  deepseek: {
    id: "deepseek",
    displayName: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
  },
  groq: {
    id: "groq",
    displayName: "Llama on Groq",
    pricingUrl: "https://groq.com/pricing",
  },
};

function tiers(
  base: QualityTier,
  overrides: Partial<Record<TaskType, QualityTier>> = {},
): Record<TaskType, QualityTier> {
  return {
    chat: base,
    classification_extraction: base,
    summarisation: base,
    code_generation: base,
    rag_qa: base,
    agentic_multistep: base,
    ...overrides,
  };
}

const BATCH_HALF_PRICE = 0.5;

export const MODELS: readonly ModelSpec[] = [
  // TODO: verify live price
  {
    id: "gpt-5",
    provider: "openai",
    displayName: "GPT-5",
    size: "flagship",
    inputPerMTok: 1.25,
    outputPerMTok: 10,
    cache: { writePerMTok: 1.25, readPerMTok: 0.125 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("frontier"),
    pricingSourceUrl: PROVIDER_INFO.openai.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "gpt-5-mini",
    provider: "openai",
    displayName: "GPT-5 mini",
    size: "mid",
    inputPerMTok: 0.25,
    outputPerMTok: 2,
    cache: { writePerMTok: 0.25, readPerMTok: 0.025 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("strong"),
    pricingSourceUrl: PROVIDER_INFO.openai.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "gpt-5-nano",
    provider: "openai",
    displayName: "GPT-5 nano",
    size: "small",
    inputPerMTok: 0.05,
    outputPerMTok: 0.4,
    cache: { writePerMTok: 0.05, readPerMTok: 0.005 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("basic", { classification_extraction: "strong", summarisation: "strong" }),
    pricingSourceUrl: PROVIDER_INFO.openai.pricingUrl,
    priceCheckedOn: null,
  },

  // TODO: verify live price
  {
    id: "claude-fable-5-2",
    provider: "anthropic",
    displayName: "Claude Fable 5.2",
    size: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cache: { writePerMTok: 10, readPerMTok: 0.2 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("frontier"),
    pricingSourceUrl: PROVIDER_INFO.anthropic.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "claude-opus-5-5",
    provider: "anthropic",
    displayName: "Claude Opus 5.5",
    size: "flagship",
    inputPerMTok: 4,
    outputPerMTok: 20,
    cache: { writePerMTok: 5, readPerMTok: 0.2 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("frontier"),
    pricingSourceUrl: PROVIDER_INFO.anthropic.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    displayName: "Claude Sonnet 5.5",
    size: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cache: { writePerMTok: 2.5, readPerMTok: 0.1 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("frontier"),
    pricingSourceUrl: PROVIDER_INFO.anthropic.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price (prompts <=100K tokens; cache write/read assumed 1.25x / 0.1x of input)
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    displayName: "Claude Haiku 5.5",
    size: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cache: { writePerMTok: 0.125, readPerMTok: 0.01 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("strong", { agentic_multistep: "basic" }),
    pricingSourceUrl: PROVIDER_INFO.anthropic.pricingUrl,
    priceCheckedOn: null,
  },

  // TODO: verify live price (prompts <=200K tokens; newer Gemini generations may have replaced this lineup)
  {
    id: "gemini-3-pro",
    provider: "google",
    displayName: "Gemini 3 Pro",
    size: "flagship",
    inputPerMTok: 2,
    outputPerMTok: 12,
    cache: { writePerMTok: 2, readPerMTok: 0.2 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("frontier"),
    pricingSourceUrl: PROVIDER_INFO.google.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "gemini-2.5-flash",
    provider: "google",
    displayName: "Gemini 2.5 Flash",
    size: "mid",
    inputPerMTok: 0.3,
    outputPerMTok: 2.5,
    cache: { writePerMTok: 0.3, readPerMTok: 0.03 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("strong"),
    pricingSourceUrl: PROVIDER_INFO.google.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "gemini-2.5-flash-lite",
    provider: "google",
    displayName: "Gemini 2.5 Flash-Lite",
    size: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.4,
    cache: { writePerMTok: 0.1, readPerMTok: 0.01 },
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("basic", { classification_extraction: "strong", summarisation: "strong" }),
    pricingSourceUrl: PROVIDER_INFO.google.pricingUrl,
    priceCheckedOn: null,
  },

  // TODO: verify live price
  {
    id: "mistral-large-latest",
    provider: "mistral",
    displayName: "Mistral Large 3",
    size: "flagship",
    inputPerMTok: 0.5,
    outputPerMTok: 1.5,
    cache: null,
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("strong"),
    pricingSourceUrl: PROVIDER_INFO.mistral.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "mistral-medium-latest",
    provider: "mistral",
    displayName: "Mistral Medium 3.1",
    size: "mid",
    inputPerMTok: 0.4,
    outputPerMTok: 2,
    cache: null,
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("strong", { agentic_multistep: "basic" }),
    pricingSourceUrl: PROVIDER_INFO.mistral.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "mistral-small-latest",
    provider: "mistral",
    displayName: "Mistral Small 3.2",
    size: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.3,
    cache: null,
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("basic", { classification_extraction: "strong", summarisation: "strong" }),
    pricingSourceUrl: PROVIDER_INFO.mistral.pricingUrl,
    priceCheckedOn: null,
  },

  // TODO: verify live price (cache write billed at the normal cache-miss input rate)
  {
    id: "deepseek-reasoner",
    provider: "deepseek",
    displayName: "DeepSeek V3.2 (thinking)",
    size: "flagship",
    inputPerMTok: 0.28,
    outputPerMTok: 0.42,
    cache: { writePerMTok: 0.28, readPerMTok: 0.028 },
    batchDiscount: null,
    qualityTiers: tiers("strong", { code_generation: "frontier" }),
    pricingSourceUrl: PROVIDER_INFO.deepseek.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "deepseek-chat",
    provider: "deepseek",
    displayName: "DeepSeek V3.2",
    size: "mid",
    inputPerMTok: 0.28,
    outputPerMTok: 0.42,
    cache: { writePerMTok: 0.28, readPerMTok: 0.028 },
    batchDiscount: null,
    qualityTiers: tiers("strong"),
    pricingSourceUrl: PROVIDER_INFO.deepseek.pricingUrl,
    priceCheckedOn: null,
  },

  // TODO: verify live price
  {
    id: "meta-llama/llama-4-maverick-17b-128e-instruct",
    provider: "groq",
    displayName: "Llama 4 Maverick",
    size: "flagship",
    inputPerMTok: 0.2,
    outputPerMTok: 0.6,
    cache: null,
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("strong", { agentic_multistep: "basic" }),
    pricingSourceUrl: PROVIDER_INFO.groq.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "llama-3.3-70b-versatile",
    provider: "groq",
    displayName: "Llama 3.3 70B",
    size: "mid",
    inputPerMTok: 0.59,
    outputPerMTok: 0.79,
    cache: null,
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("strong", { code_generation: "basic", agentic_multistep: "basic" }),
    pricingSourceUrl: PROVIDER_INFO.groq.pricingUrl,
    priceCheckedOn: null,
  },
  // TODO: verify live price
  {
    id: "llama-3.1-8b-instant",
    provider: "groq",
    displayName: "Llama 3.1 8B",
    size: "small",
    inputPerMTok: 0.05,
    outputPerMTok: 0.08,
    cache: null,
    batchDiscount: BATCH_HALF_PRICE,
    qualityTiers: tiers("basic"),
    pricingSourceUrl: PROVIDER_INFO.groq.pricingUrl,
    priceCheckedOn: null,
  },
];

const MODELS_BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelSpec | undefined {
  return MODELS_BY_ID.get(id);
}

export function getModelsByProvider(provider: Provider): ModelSpec[] {
  return MODELS.filter((m) => m.provider === provider);
}
