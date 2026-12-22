import type { QualityTier } from "@/data/models";
import type { LeverKey } from "@/lib/engine/types";
import type { QualityRequirement, TaskType } from "@/types/workload";

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Chat / assistant",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / Q&A",
  agentic_multistep: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export const TIER_LABELS: Record<QualityTier, string> = {
  frontier: "Frontier",
  strong: "Strong",
  basic: "Basic",
};

export const LEVER_LABELS: Record<LeverKey, { name: string; detail: string }> = {
  downgrade: { name: "Model switch", detail: "Cheapest model that still meets your quality bar" },
  routing: { name: "Routing", detail: "Easy requests sent to a cheaper strong-tier model" },
  caching: { name: "Prompt caching", detail: "Repeated prompt prefix billed at the cache-read rate" },
  batch: { name: "Batch pricing", detail: "Work that can wait a few hours sent through the batch API" },
  meterline: { name: "Meterline commitment", detail: "20% committed-capacity discount, applied last" },
};
