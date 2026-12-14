import { conformance } from "@calc/core";
import { describe, expect, it } from "vitest";
import { gamma } from "./gamma.ts";

describe("Distribución Gamma", () => {
  describe("Identificación y parámetros", () => {
    it("debe tener el identificador y nombre correctos", () => {
      expect(gamma.id).toBe("gamma");
      expect(gamma.name).toBe("Gamma");
      expect(gamma.support).toBe("[0, ∞)");
    });

    it("debe aceptar parámetros válidos", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: 3,
        theta: 0.5,
      });

      expect(result.success).toBe(true);
    });

    it("debe aceptar alpha igual a 700", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: 700,
        theta: 1,
      });

      expect(result.success).toBe(true);
    });

    it("debe rechazar alpha mayor que 700", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: 701,
        theta: 1,
      });

      expect(result.success).toBe(false);
    });

    it("debe rechazar alpha que no sea entero", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: 2.5,
        theta: 1,
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("alpha debe ser un entero");
      }
    });

    it("debe rechazar alpha igual a cero", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: 0,
        theta: 1,
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("alpha debe ser mayor o igual a 1");
      }
    });

    it("debe rechazar alpha negativo", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: -2,
        theta: 1,
      });

      expect(result.success).toBe(false);
    });

    it("debe rechazar theta igual a cero", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: 3,
        theta: 0,
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("theta debe ser mayor que 0");
      }
    });

    it("debe rechazar theta negativo", () => {
      const result = gamma.paramsSchema.safeParse({
        alpha: 3,
        theta: -1,
      });

      expect(result.success).toBe(false);
    });
  });

  describe("Media y varianza", () => {
    const params = { alpha: 3, theta: 0.5 };

    it("debe calcular correctamente la media", () => {
      expect(gamma.mean(params)).toBeCloseTo(1.5, 12);
    });

    it("debe calcular correctamente la varianza", () => {
      expect(gamma.variance(params)).toBeCloseTo(0.75, 12);
    });

    it("debe utilizar theta como parámetro de escala", () => {
      const variance = gamma.variance(params);

      expect(variance).toBeCloseTo(0.75, 12);
      expect(variance).not.toBeCloseTo(12, 12);
    });
  });

  describe("Función de densidad (PDF)", () => {
    it("debe devolver cero para valores negativos", () => {
      expect(gamma.pdf(-1, { alpha: 3, theta: 2 })).toBe(0);
    });

    it("debe calcular correctamente la densidad para alpha=3 y theta=2", () => {
      const params = { alpha: 3, theta: 2 };
      // Valores de referencia de SciPy 1.17.0.
      expect(gamma.pdf(2, params)).toBeCloseTo(0.09196986029286058, 12);
      expect(gamma.pdf(4, params)).toBeCloseTo(0.1353352832366127, 12);
    });

    it("debe devolver 1/theta en x=0 cuando alpha=1", () => {
      expect(gamma.pdf(0, { alpha: 1, theta: 2 })).toBe(0.5);
    });

    it("debe devolver cero en x=0 cuando alpha es mayor que 1", () => {
      expect(gamma.pdf(0, { alpha: 3, theta: 2 })).toBe(0);
    });

    it("debe devolver cero para infinito positivo", () => {
      expect(gamma.pdf(Infinity, { alpha: 3, theta: 2 })).toBe(0);
    });
  });

  describe("Función de distribución acumulada (CDF)", () => {
    it("debe devolver cero para x menor o igual a cero", () => {
      const params = { alpha: 3, theta: 2 };

      expect(gamma.cdf(-1, params)).toBe(0);
      expect(gamma.cdf(0, params)).toBe(0);
    });

    it("debe coincidir con SciPy para alpha=3 y theta=2", () => {
      const params = { alpha: 3, theta: 2 };

      expect(gamma.cdf(2, params)).toBeCloseTo(0.08030139707139416, 12);
      expect(gamma.cdf(4, params)).toBeCloseTo(0.3233235838169365, 12);
    });

    it("debe coincidir con SciPy para alpha=700", () => {
      const params = { alpha: 700, theta: 1 };

      // Valores de referencia de SciPy.
      expect(gamma.cdf(700, params)).toBeCloseTo(0.5050262400556824, 12);
      expect(gamma.cdf(800, params)).toBeCloseTo(0.999855949846179, 12);
    });

    it("debe calcular correctamente P(1 < X < 2)", () => {
      const params = { alpha: 3, theta: 0.5 };

      const probability = gamma.cdf(2, params) - gamma.cdf(1, params);

      expect(probability).toBeCloseTo(0.4385731106295192, 12);
    });

    it("debe calcular correctamente P(X > 8)", () => {
      const params = { alpha: 3, theta: 2 };

      const probability = 1 - gamma.cdf(8, params);

      expect(probability).toBeCloseTo(0.2381033055535443, 12);
    });

    it("debe devolver uno cuando x tiende a infinito", () => {
      expect(gamma.cdf(Infinity, { alpha: 3, theta: 2 })).toBe(1);
    });

    it("nunca debe devolver valores negativos ni mayores que uno", () => {
      const parameterSets = [
        { alpha: 1, theta: 1 },
        { alpha: 3, theta: 0.5 },
        { alpha: 10, theta: 2 },
        { alpha: 100, theta: 1 },
        { alpha: 600, theta: 1 },
        { alpha: 700, theta: 1 },
      ];

      for (const params of parameterSets) {
        const range = gamma.defaultRange(params);

        for (let i = 0; i <= 100; i++) {
          const x = range.from + (range.to - range.from) * (i / 100);

          const result = gamma.cdf(x, params);

          expect(result).toBeGreaterThanOrEqual(0);
          expect(result).toBeLessThanOrEqual(1);
        }
      }
    });

    it("debe ser no decreciente", () => {
      const params = { alpha: 3, theta: 2 };
      const range = gamma.defaultRange(params);

      let previous = gamma.cdf(range.from, params);

      for (let i = 1; i <= 100; i++) {
        const x = range.from + (range.to - range.from) * (i / 100);

        const current = gamma.cdf(x, params);

        expect(current).toBeGreaterThanOrEqual(previous);
        previous = current;
      }
    });
  });

  describe("Equivalencia con la distribución exponencial", () => {
    it("debe coincidir con una exponencial cuando alpha=1", () => {
      const params = { alpha: 1, theta: 2 };

      // Gamma(alpha=1, theta=2) = Exponencial(lambda=0.5).
      const expected = 1 - Math.exp(-3 / 2);

      expect(gamma.cdf(3, params)).toBeCloseTo(expected, 12);
      expect(gamma.cdf(3, params)).toBeCloseTo(0.7768698398515702, 12);
    });

    it("debe tener la misma densidad que la exponencial cuando alpha=1", () => {
      const params = { alpha: 1, theta: 2 };

      const expected = (1 / 2) * Math.exp(-3 / 2);

      expect(gamma.pdf(3, params)).toBeCloseTo(expected, 12);
    });
  });

  describe("Rango por defecto", () => {
    it("debe comenzar en cero", () => {
      const range = gamma.defaultRange({
        alpha: 3,
        theta: 0.5,
      });

      expect(range.from).toBe(0);
    });

    it("debe terminar en la media más cinco desviaciones estándar", () => {
      const range = gamma.defaultRange({
        alpha: 3,
        theta: 0.5,
      });

      expect(range.to).toBeCloseTo(5.830127018922193, 12);
    });
  });

  describe("Conformidad con Distribution", () => {
    it("debe pasar todas las pruebas de conformidad", () => {
      expect(conformance(gamma, { alpha: 3, theta: 2 })).toEqual([]);
    });

    it("debe pasar las pruebas de conformidad con alpha=100", () => {
      expect(conformance(gamma, { alpha: 100, theta: 1 })).toEqual([]);
    });

    it("debe pasar las pruebas de conformidad con alpha=700", () => {
      expect(conformance(gamma, { alpha: 700, theta: 1 })).toEqual([]);
    });
  });
});
