import type { Distribution } from "./distribution.ts";
import { CalculationError } from "./errors.ts";

export interface Stats {
  mean: number;
  variance: number;
  stdDev: number;
}

export function stats<P>(dist: Distribution<P>, params: P): Stats {
  const mean = dist.mean(params);
  const variance = dist.variance(params);
  if (!Number.isFinite(mean) || !Number.isFinite(variance) || variance < 0) {
    throw new CalculationError(`${dist.id}: media o varianza inválida`);
  }
  return { mean, variance, stdDev: Math.sqrt(variance) };
}
