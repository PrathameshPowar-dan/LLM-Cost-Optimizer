export const REPORT_ID_PATTERN = /^c[a-z0-9]{20,31}$/;

export function isReportId(value: string): boolean {
  return REPORT_ID_PATTERN.test(value);
}

export function reportPath(id: string): string {
  return `/r/${id}`;
}
