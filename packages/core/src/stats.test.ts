import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { Distribution } from "./distribution.ts";
import { CalculationError } from "./errors.ts";
import { stats } from "./stats.ts";

const gamma: Distribution<{ alpha: number; theta: number }> = {
  id: "fake-gamma",
  name: "Gamma falsa",
  support: "[0, ∞)",
  paramsSchema: z.object({ alpha: z.number(), theta: z.number() }),
  pdf: () => 0,
  cdf: () => 0,
  mean: ({ alpha, theta }) => alpha * theta,
  variance: ({ alpha, theta }) => alpha * theta * theta,
  defaultRange: () => ({ from: 0, to: 1 }),
};

describe("stats", () => {
  it("devuelve media, varianza y stdDev como raíz de la varianza", () => {
    // Valores del ejemplo de docs/api.md.
    expect(stats(gamma, { alpha: 3, theta: 0.5 })).toEqual({
      mean: 1.5,
      variance: 0.75,
      stdDev: 0.8660254037844386,
    });
  });

  it.each([NaN, Infinity])("lanza CalculationError si la media es %s", (bad) => {
    expect(() => stats({ ...gamma, mean: () => bad }, { alpha: 3, theta: 0.5 })).toThrow(
      CalculationError,
    );
  });

  it.each([NaN, Infinity, -1])("lanza CalculationError si la varianza es %s", (bad) => {
    expect(() => stats({ ...gamma, variance: () => bad }, { alpha: 3, theta: 0.5 })).toThrow(
      CalculationError,
    );
  });
});
