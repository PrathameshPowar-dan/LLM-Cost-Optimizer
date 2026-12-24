const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const integer = new Intl.NumberFormat("en-US");

export function formatUsd(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return usdCompact.format(value);
  if (abs >= 100) return usdWhole.format(value);
  return usdCents.format(value);
}

export function formatCount(value: number): string {
  return integer.format(Math.round(value));
}

export function formatUnitUsd(value: number): string {
  if (value === 0) return "$0";
  if (Math.abs(value) >= 1) return usdCents.format(value);
  return `$${value.toPrecision(2)}`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}
