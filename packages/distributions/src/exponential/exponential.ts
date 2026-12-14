import type { Distribution } from "@calc/core";
import { z } from "zod";

const paramsSchema = z.object({
  // lambda es la tasa. La media es 1 / lambda.
  lambda: z
    .number({ error: "lambda debe ser un número" })
    .positive({ error: "lambda debe ser mayor que 0" })
    .meta({ title: "λ (tasa)" }),
});

export type ExponentialParams = z.infer<typeof paramsSchema>;

export const exponential: Distribution<ExponentialParams> = {
  id: "exponential",
  name: "Exponencial",
  support: "[0, ∞)",
  paramsSchema,
  // El equipo Exponencial escribe la densidad.
  pdf: () => 0,
  // El equipo Exponencial escribe la acumulada.
  cdf: () => 0,
  mean: ({ lambda }) => 1 / lambda,
  variance: ({ lambda }) => 1 / lambda ** 2,
  defaultRange: ({ lambda }) => ({ from: 0, to: 6 / lambda }),
};
