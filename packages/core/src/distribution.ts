import type { ZodType } from "zod";

export interface Range {
  from: number;
  to: number;
}

// Forma tomada de docs/api.md y del ADR 0003.
export interface Distribution<P = unknown> {
  id: string;
  name: string;
  /** Texto para mostrar, por ejemplo "[0, ∞)". */
  support: string;
  /** Valida params. El contrato y el JSON Schema de la API salen de aquí. */
  paramsSchema: ZodType<P>;
  pdf(x: number, params: P): number;
  /** Acumulada en x. Siempre entre 0 y 1. */
  cdf(x: number, params: P): number;
  mean(params: P): number;
  variance(params: P): number;
  /** Rango para dibujar cuando la petición no trae range. */
  defaultRange(params: P): Range;
}
