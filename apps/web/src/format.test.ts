import { expect, it } from "vitest";
import { formatNumber, intervalLabel } from "./format.ts";

it("redondea a 4 decimales sin ceros de relleno", () => {
  expect(formatNumber(0.68268949)).toBe("0.6827");
  expect(formatNumber(2)).toBe("2");
  expect(formatNumber(1234.5)).toBe("1,234.5");
});

it("la etiqueta del intervalo depende de los extremos llenos", () => {
  expect(intervalLabel(1, undefined)).toBe("P(X > 1)");
  expect(intervalLabel(undefined, 2)).toBe("P(X < 2)");
  expect(intervalLabel(1, 2)).toBe("P(1 < X < 2)");
});
