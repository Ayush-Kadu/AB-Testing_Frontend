// ============================================================================
// Formatting helpers for the A/B Testing feature.
// (App already depends on date-fns — swap these for date-fns calls if you'd
// rather standardize on that instead of the native Intl/Date APIs used here.)
// ============================================================================

export function formatDate(isoString: string): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatPercent(value: number, fractionDigits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${value.toFixed(fractionDigits)}%`;
}

export function formatNumber(value: number): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat().format(value);
}

/** Derives CTR (%) from clicks/impressions when the API doesn't already return it. */
export function computeCtr(clicks: number, impressions: number): number {
  if (!impressions) return 0;
  return (clicks / impressions) * 100;
}

/** Derives conversion rate (%) from conversions/clicks when the API doesn't already return it. */
export function computeConversionRate(conversions: number, clicks: number): number {
  if (!clicks) return 0;
  return (conversions / clicks) * 100;
}
