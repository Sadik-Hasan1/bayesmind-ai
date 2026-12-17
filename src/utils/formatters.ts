// formatters.ts — Number and display formatting helpers

/** Format a probability (0–1) as a percentage string with given decimal places */
export function fmtPct(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/** Format a probability as a 4-decimal string */
export function fmtProb(value: number): string {
  return value.toFixed(4);
}

/** Format absolute error ε */
export function fmtEpsilon(value: number): string {
  return value.toFixed(5);
}

/** Format sample count with locale separators */
export function fmtN(n: number): string {
  return n.toLocaleString();
}

/** Map a 0–1 probability to a confidence label */
export function confidenceLabel(p: number): string {
  if (p >= 0.90) return 'Very High';
  if (p >= 0.75) return 'High';
  if (p >= 0.60) return 'Moderate';
  if (p >= 0.45) return 'Low';
  return 'Very Low';
}
