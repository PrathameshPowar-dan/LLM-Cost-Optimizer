export const SITE = {
  name: "Rightsize",
  tagline: "Rightsize your LLM bill",
  description:
    "Describe your LLM workload and see which cheaper models meet your quality bar, which pricing levers you're missing, and what you'd save each month.",
  repoUrl: "https://github.com/PrathameshPowar-dan/LLM-Cost-Optimizer",
} as const;

export function docUrl(file: string): string {
  return `${SITE.repoUrl}/blob/main/${file}`;
}
