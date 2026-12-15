const number = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 4 });

/** La API manda números completos. El front redondea solo al mostrar. */
export const formatNumber = (n: number) => number.format(n);

export function intervalLabel(from?: number, to?: number): string {
  if (from !== undefined && to !== undefined)
    return `P(${formatNumber(from)} < X < ${formatNumber(to)})`;
  if (from !== undefined) return `P(X > ${formatNumber(from)})`;
  return `P(X < ${formatNumber(to ?? 0)})`;
}
