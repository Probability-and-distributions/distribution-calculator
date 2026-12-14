import type { ZodType } from "zod";
import type { DistributionId } from "./schemas.ts";

export interface Range {
  from: number;
  to: number;
}

export interface Distribution<P = unknown> {
  id: DistributionId;
  name: string;
  support: string;
  paramsSchema: ZodType<P>;
  pdf(x: number, params: P): number;
  cdf(x: number, params: P): number;
  mean(params: P): number;
  variance(params: P): number;
  /** Inversa de la cdf, con p entre 0 y 1 sin los extremos. Opcional, ADR 0011. */
  quantile?(p: number, params: P): number;
  /** Rango para dibujar si la petición no trae range. */
  defaultRange(params: P): Range;
}
