export function formatReading(value: number | null | undefined, unit?: string): string {
  if (value == null) return "—";
  const formatted = value.toFixed(1);
  return unit ? `${formatted} ${unit}` : formatted;
}
