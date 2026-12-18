const number = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 4 });

/** La API manda números completos. El front redondea solo al mostrar. */
export const formatNumber = (n: number) => number.format(n);

export function intervalLabel(from?: number, to?: number): string {
  if (from !== undefined && to !== undefined)
    return `P(${formatNumber(from)} < X < ${formatNumber(to)})`;
  if (from !== undefined) return `P(X > ${formatNumber(from)})`;
  return `P(X < ${formatNumber(to ?? 0)})`;
}

const tick = new Intl.NumberFormat("es-MX", { maximumSignificantDigits: 3 });
const scientific = new Intl.NumberFormat("es-MX", {
  notation: "scientific",
  maximumFractionDigits: 1,
});

/** Marcas de eje: cortas, y en notación científica cuando el valor es muy chico o muy grande. */
export function formatTick(n: number): string {
  const size = Math.abs(n);
  return size !== 0 && (size < 0.001 || size >= 100000) ? scientific.format(n) : tick.format(n);
}
