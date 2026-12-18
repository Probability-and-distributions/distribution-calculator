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
  pdf: (x, { lambda }) => (x < 0 ? 0 : lambda * Math.exp(-lambda * x)),
  cdf: (x, { lambda }) => (x < 0 ? 0 : 1 - Math.exp(-lambda * x)),
  // Inversa de 1 - e^(-λx). log1p conserva precisión con p pequeño.
  quantile: (p, { lambda }) => -Math.log1p(-p) / lambda,
  mean: ({ lambda }) => 1 / lambda,
  variance: ({ lambda }) => 1 / lambda ** 2,
  defaultRange: ({ lambda }) => ({ from: 0, to: 6 / lambda }),
};
