export function formatAmount(
  value: number,
  currency?: string | null,
  maximumFractionDigits = 0,
  minimumFractionDigits = 0,
): string {
  const num = Math.abs(value).toLocaleString("es-AR", {
    minimumFractionDigits,
    maximumFractionDigits,
  });
  return `${value < 0 ? "-" : ""}${currency ? `${currency} ` : ""}${num}`;
}
