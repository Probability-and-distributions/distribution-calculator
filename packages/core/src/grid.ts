import type { Distribution, Range } from "./distribution.ts";
import { CalculationError } from "./errors.ts";

export interface Point {
  x: number;
  pdf: number;
  cdf: number;
}

// El último punto se fija en to para evitar el error de redondeo.
export function linspace(range: Range, points: number): number[] {
  if (!Number.isInteger(points) || points < 2) {
    throw new RangeError("points debe ser un entero mayor o igual a 2");
  }
  const step = (range.to - range.from) / (points - 1);
  return Array.from({ length: points }, (_, i) =>
    i === points - 1 ? range.to : range.from + i * step,
  );
}

export function series<P>(dist: Distribution<P>, params: P, range: Range, points: number): Point[] {
  return linspace(range, points).map((x) => {
    const pdf = dist.pdf(x, params);
    const cdf = dist.cdf(x, params);
    if (!Number.isFinite(x) || !Number.isFinite(pdf) || !Number.isFinite(cdf)) {
      throw new CalculationError(`${dist.id}: x, pdf o cdf no es finita en x = ${x}`);
    }
    return { x, pdf, cdf };
  });
}
