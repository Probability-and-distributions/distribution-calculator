import type { Range } from "./distribution.js";

// Incluye los dos extremos. El último punto se fija en to para que el redondeo no lo mueva.
export function linspace(range: Range, points: number): number[] {
  if (!Number.isInteger(points) || points < 2) {
    throw new RangeError("points debe ser un entero mayor o igual a 2");
  }
  const step = (range.to - range.from) / (points - 1);
  return Array.from({ length: points }, (_, i) =>
    i === points - 1 ? range.to : range.from + i * step,
  );
}
