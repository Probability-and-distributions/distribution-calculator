import type { Distribution } from "./distribution.js";
import { CalculationError } from "./errors.js";

export interface Stats {
  mean: number;
  variance: number;
  stdDev: number;
}

// Una varianza negativa daría NaN en la raíz, así que también es error de cálculo.
export function stats<P>(dist: Distribution<P>, params: P): Stats {
  const mean = dist.mean(params);
  const variance = dist.variance(params);
  if (!Number.isFinite(mean) || !Number.isFinite(variance) || variance < 0) {
    throw new CalculationError(`${dist.id}: media o varianza inválida`);
  }
  return { mean, variance, stdDev: Math.sqrt(variance) };
}
