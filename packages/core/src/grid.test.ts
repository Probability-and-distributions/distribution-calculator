import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { Distribution } from "./distribution.ts";
import { CalculationError } from "./errors.ts";
import { linspace, series } from "./grid.ts";

describe("linspace", () => {
  it("devuelve exactamente los puntos pedidos", () => {
    expect(linspace({ from: 0, to: 1 }, 2)).toHaveLength(2);
    expect(linspace({ from: 0, to: 1 }, 200)).toHaveLength(200);
    expect(linspace({ from: 0, to: 1 }, 1000)).toHaveLength(1000);
  });

  it("empieza en from y termina exactamente en to", () => {
    const xs = linspace({ from: 0, to: 5.830127018922193 }, 200);
    expect(xs[0]).toBe(0);
    expect(xs.at(-1)).toBe(5.830127018922193);
  });

  it("reparte los puntos con el mismo paso", () => {
    expect(linspace({ from: -1, to: 1 }, 5)).toEqual([-1, -0.5, 0, 0.5, 1]);
  });

  it("rechaza menos de dos puntos o una cantidad no entera", () => {
    expect(() => linspace({ from: 0, to: 1 }, 1)).toThrow(RangeError);
    expect(() => linspace({ from: 0, to: 1 }, 2.5)).toThrow(RangeError);
  });
});

const uniform: Distribution<Record<string, never>> = {
  id: "uniform",
  name: "Uniforme falsa",
  support: "[0, 1]",
  paramsSchema: z.object({}).strict(),
  pdf: (x) => (x >= 0 && x <= 1 ? 1 : 0),
  cdf: (x) => Math.min(1, Math.max(0, x)),
  mean: () => 0.5,
  variance: () => 1 / 12,
  defaultRange: () => ({ from: 0, to: 1 }),
};

describe("series", () => {
  it("el tipo Distribution solo acepta los cuatro ids del contrato", () => {
    // @ts-expect-error "Gamma" no es un id del contrato.
    const wrong: Distribution<Record<string, never>> = { ...uniform, id: "Gamma" };
    expect(wrong.id).toBe("Gamma");
  });

  it("devuelve exactamente points puntos con x, pdf y cdf", () => {
    const result = series(uniform, {}, { from: 0, to: 1 }, 200);
    expect(result).toHaveLength(200);
    expect(result[0]).toEqual({ x: 0, pdf: 1, cdf: 0 });
    expect(result.at(-1)).toEqual({ x: 1, pdf: 1, cdf: 1 });
  });

  it.each([NaN, Infinity, -Infinity])("lanza CalculationError si la pdf da %s", (bad) => {
    const broken = { ...uniform, pdf: () => bad };
    expect(() => series(broken, {}, { from: 0, to: 1 }, 10)).toThrow(CalculationError);
  });

  it("lanza CalculationError si el ancho del rango no es finito", () => {
    const constant = { ...uniform, pdf: () => 1, cdf: () => 0.5 };
    expect(() => series(constant, {}, { from: -1e308, to: 1e308 }, 3)).toThrow(CalculationError);
  });

  it.each([NaN, Infinity])("lanza CalculationError si la cdf da %s", (bad) => {
    const broken = { ...uniform, cdf: () => bad };
    expect(() => series(broken, {}, { from: 0, to: 1 }, 10)).toThrow(CalculationError);
  });
});
