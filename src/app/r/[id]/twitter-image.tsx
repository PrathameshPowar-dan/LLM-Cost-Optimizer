import { OG_ALT, OG_SIZE, renderReportImage } from "@/lib/report/og-image";

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function TwitterImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return renderReportImage(id);
}
