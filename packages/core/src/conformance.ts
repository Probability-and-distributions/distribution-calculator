import type { Distribution, Range } from "./distribution.ts";
import { linspace } from "./grid.ts";

export type ConformanceRule =
  | "pdf-non-negative"
  | "cdf-bounded-non-decreasing"
  | "pdf-integral-matches-cdf"
  | "quantile-inverts-cdf";

const INTEGRAL_TOLERANCE = 0.005;
const SAMPLE_POINTS = 1001;
const INTEGRAL_STEPS = 10_000;
const INTEGRAL_SEGMENTS = 4;
const QUANTILE_TOLERANCE = 1e-9;
// p de 0.01 a 0.99, sin los extremos que excluye el ADR 0011.
const QUANTILE_PS = linspace({ from: 0.01, to: 0.99 }, 99);

// 10 000 pasos dejan el error de un salto de la pdf bajo 0.005.
function integrate(f: (x: number) => number, range: Range): number {
  const xs = linspace(range, INTEGRAL_STEPS + 1);
  const h = (range.to - range.from) / INTEGRAL_STEPS;
  const sum = xs.reduce((acc, x, i) => acc + (i === 0 || i === INTEGRAL_STEPS ? 0.5 : 1) * f(x), 0);
  return sum * h;
}

/** Reglas rotas en defaultRange. Vacía si cumple todo. */
export function conformance<P>(dist: Distribution<P>, params: P): ConformanceRule[] {
  const range = dist.defaultRange(params);
  // Con from igual a to las reglas pasarían sin probar nada.
  if (!(Number.isFinite(range.from) && Number.isFinite(range.to) && range.from < range.to)) {
    throw new RangeError(`${dist.id}: defaultRange debe cumplir from menor que to`);
  }
  const xs = linspace(range, SAMPLE_POINTS);
  const pdf = (x: number) => dist.pdf(x, params);
  const cdf = (x: number) => dist.cdf(x, params);
  const broken: ConformanceRule[] = [];

  if (!xs.map(pdf).every((p) => Number.isFinite(p) && p >= 0)) {
    broken.push("pdf-non-negative");
  }

  // Con NaN toda comparación da false y cuenta como falla.
  const cdfs = xs.map(cdf);
  const cdfOk = cdfs.every((c, i) => {
    const previous = cdfs[i - 1];
    return c >= 0 && c <= 1 && (previous === undefined || c >= previous);
  });
  if (!cdfOk) {
    broken.push("cdf-bounded-non-decreasing");
  }

  const edges = linspace(range, INTEGRAL_SEGMENTS + 1);
  const intervals = [range, ...edges.slice(1).map((to, i) => ({ from: edges[i] ?? to, to }))];
  const integralOk = intervals.every(
    (r) => Math.abs(integrate(pdf, r) - (cdf(r.to) - cdf(r.from))) <= INTEGRAL_TOLERANCE,
  );
  if (!integralOk) {
    broken.push("pdf-integral-matches-cdf");
  }

  const { quantile } = dist;
  if (quantile) {
    const qs = QUANTILE_PS.map((p) => quantile(p, params));
    const quantileOk = QUANTILE_PS.every((p, i) => {
      const q = qs[i] ?? Number.NaN;
      const previous = qs[i - 1];
      return (
        Math.abs(cdf(q) - p) <= QUANTILE_TOLERANCE && (previous === undefined || q >= previous)
      );
    });
    if (!quantileOk) {
      broken.push("quantile-inverts-cdf");
    }
  }

  return broken;
}
