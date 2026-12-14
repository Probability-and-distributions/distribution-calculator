import type { Distribution } from "@calc/core";
import { z } from "zod";

const paramsSchema = z
  .object({
    // alpha es entero para que la acumulada sea una suma finita. Ver ADR 0007.
    alpha: z
      .number({ error: "alpha debe ser un número" })
      .int({ error: "alpha debe ser un entero" })
      .min(1, { error: "alpha debe ser mayor o igual a 1" })
      .max(700, { error: "alpha debe ser menor o igual a 700" })
      .meta({ title: "α (forma)" }),
    // theta es la escala, no la tasa. theta = 1 / lambda.
    theta: z
      .number({ error: "theta debe ser un número" })
      .positive({ error: "theta debe ser mayor que 0" })
      .meta({ title: "θ (escala)" }),
  })
  .strict();

export type GammaParams = z.infer<typeof paramsSchema>;

/**
 * Calcula ln(n!) para evitar desbordamientos numericos al calcular factoriales grandes.
 */
function logFactorial(n: number): number {
  let result = 0;

  for (let i = 2; i <= n; i++) {
    result += Math.log(i);
  }

  return result;
}

/**
 * Función de densidad de probabilidad Gamma.
 *
 * f(x) = x^(alpha-1) * exp(-x/theta) / (factorial(alpha-1) * theta^alpha)
 */
function gammaPDF(x: number, alpha: number, theta: number): number {
  if (x < 0) return 0;

  // Caso especial en el limite inferior.
  if (x === 0) {
    return alpha === 1 ? 1 / theta : 0;
  }

  if (x === Infinity) return 0;

  const z = x / theta;

  const logPdf = (alpha - 1) * Math.log(x) - z - logFactorial(alpha - 1) - alpha * Math.log(theta);
  return Math.exp(logPdf);
}

/**
 * Funcin de distribucion acumulada Gamma.
 *
 * F(x) = 1 - exp(-z) * sum(z^k / k!) donde z = x/theta y k = 0,...,alpha-1.
 */
function gammaCDF(x: number, alpha: number, theta: number): number {
  if (x <= 0) return 0;

  const z = x / theta;

  if (z === Infinity) return 1;
  if (z === 0) return 0;

  // Calculamos la suma en escala logaritmica para reducir problemas de desbordamiento numerico.
  let maxLog = 0;
  let scaledSum = 1;
  let logTerm = 0;

  for (let k = 1; k < alpha; k++) {
    logTerm += Math.log(z) - Math.log(k);

    if (logTerm > maxLog) {
      scaledSum = scaledSum * Math.exp(maxLog - logTerm) + 1;
      maxLog = logTerm;
    } else {
      scaledSum += Math.exp(logTerm - maxLog);
    }
  }

  const survival = Math.exp(-z + maxLog) * scaledSum;

  // Evita pequeñas desviaciones por redondeo.
  return Math.max(0, Math.min(1, 1 - survival));
}

export const gamma: Distribution<GammaParams> = {
  id: "gamma",
  name: "Gamma",
  support: "[0, ∞)",
  paramsSchema,
  pdf: (x, { alpha, theta }) => gammaPDF(x, alpha, theta),
  cdf: (x, { alpha, theta }) => gammaCDF(x, alpha, theta),
  mean: ({ alpha, theta }) => alpha * theta,
  variance: ({ alpha, theta }) => alpha * theta ** 2,
  defaultRange: ({ alpha, theta }) => ({
    from: 0,
    to: alpha * theta + 5 * theta * Math.sqrt(alpha),
  }),
};
