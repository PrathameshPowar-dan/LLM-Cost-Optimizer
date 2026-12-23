import type { WorkloadResult } from "@/lib/engine/types";

export interface PublicReport {
  id: string;
  createdAt: string;
  result: WorkloadResult;
}

export function toPublicResult(result: WorkloadResult): WorkloadResult {
  return {
    ...result,
    lines: result.lines.map((line) => ({ ...line, label: undefined })),
  };
}
