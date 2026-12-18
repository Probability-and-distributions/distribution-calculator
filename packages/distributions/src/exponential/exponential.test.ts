import { conformance } from "@calc/core";
import { describe, expect, it } from "vitest";
import { exponential } from "./exponential.ts";

// Valores de referencia de SciPy 1.18.1, scipy.stats.expon con scale = 1 / lambda.
describe("Distribución Exponencial", () => {
  describe("Identificación y parámetros", () => {
    it("debe tener el identificador, nombre y soporte correctos", () => {
      expect(exponential.id).toBe("exponential");
      expect(exponential.name).toBe("Exponencial");
      expect(exponential.support).toBe("[0, ∞)");
    });

    it("debe aceptar parámetros válidos", () => {
      expect(exponential.paramsSchema.safeParse({ lambda: 2 }).success).toBe(true);
    });

    it("debe rechazar lambda igual a cero", () => {
      const result = exponential.paramsSchema.safeParse({ lambda: 0 });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("lambda debe ser mayor que 0");
      }
    });

    it("debe rechazar lambda negativo", () => {
      expect(exponential.paramsSchema.safeParse({ lambda: -1 }).success).toBe(false);
    });

    it("debe rechazar lambda infinito", () => {
      expect(exponential.paramsSchema.safeParse({ lambda: Infinity }).success).toBe(false);
    });

    it("debe rechazar lambda ausente", () => {
      const result = exponential.paramsSchema.safeParse({});

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("lambda debe ser un número");
      }
    });
  });

  describe("Media y varianza", () => {
    const params = { lambda: 2 };

    it("debe calcular correctamente la media", () => {
      expect(exponential.mean(params)).toBeCloseTo(0.5, 12);
    });

    it("debe calcular correctamente la varianza", () => {
      expect(exponential.variance(params)).toBeCloseTo(0.25, 12);
    });
  });

  describe("Función de densidad (PDF)", () => {
    it("debe devolver cero para valores negativos", () => {
      expect(exponential.pdf(-1, { lambda: 2 })).toBe(0);
    });

    it("con lambda 2, la densidad en 1 es 0.2706705664732254 según SciPy", () => {
      expect(exponential.pdf(1, { lambda: 2 })).toBeCloseTo(0.2706705664732254, 12);
    });

    it("debe devolver lambda cuando x es cero", () => {
      expect(exponential.pdf(0, { lambda: 2 })).toBe(2);
    });

    it("debe devolver cero para infinito positivo", () => {
      expect(exponential.pdf(Infinity, { lambda: 2 })).toBe(0);
    });
  });

  describe("Función de distribución acumulada (CDF)", () => {
    it("debe devolver cero para valores negativos y para cero", () => {
      const params = { lambda: 2 };

      expect(exponential.cdf(-1, params)).toBe(0);
      expect(exponential.cdf(0, params)).toBe(0);
    });

    it("con lambda 2, la acumulada en 1 es 0.8646647167633873 según SciPy", () => {
      expect(exponential.cdf(1, { lambda: 2 })).toBeCloseTo(0.8646647167633873, 12);
    });

    it("debe devolver uno para infinito positivo", () => {
      expect(exponential.cdf(Infinity, { lambda: 2 })).toBe(1);
    });

    it("nunca debe devolver valores fuera de [0, 1] y debe ser no decreciente", () => {
      const params = { lambda: 2 };
      const range = exponential.defaultRange(params);
      let previous = exponential.cdf(range.from, params);

      for (let i = 0; i <= 100; i++) {
        const x = range.from + ((range.to - range.from) * i) / 100;
        const current = exponential.cdf(x, params);

        expect(current).toBeGreaterThanOrEqual(0);
        expect(current).toBeLessThanOrEqual(1);
        expect(current).toBeGreaterThanOrEqual(previous);
        previous = current;
      }
    });

    it("debe calcular correctamente P(a < X < b)", () => {
      const params = { lambda: 2 };
      const probability = exponential.cdf(2, params) - exponential.cdf(1, params);

      expect(probability).toBeCloseTo(Math.exp(-2) - Math.exp(-4), 12);
    });
  });

  describe("Rango por defecto", () => {
    it("debe comenzar en cero y terminar en seis veces la media", () => {
      const range = exponential.defaultRange({ lambda: 2 });

      expect(range.from).toBe(0);
      expect(range.to).toBeCloseTo(3, 12);
    });
  });

  // Valores de referencia de scipy.stats.expon.ppf.
  describe("Percentil", () => {
    it("con lambda 2, el cuantil de 0.5 es 0.34657359027997264", () => {
      expect(exponential.quantile?.(0.5, { lambda: 2 })).toBeCloseTo(0.34657359027997264, 9);
    });

    it("con lambda 1, el cuantil de 0.95 es 2.995732273553991", () => {
      expect(exponential.quantile?.(0.95, { lambda: 1 })).toBeCloseTo(2.995732273553991, 9);
    });
  });

  describe("Conformidad con Distribution", () => {
    it("debe pasar las pruebas de conformidad", () => {
      expect(conformance(exponential, { lambda: 2 })).toEqual([]);
    });

    it("debe pasar las pruebas de conformidad con otro valor de lambda", () => {
      expect(conformance(exponential, { lambda: 0.5 })).toEqual([]);
    });
  });
});
