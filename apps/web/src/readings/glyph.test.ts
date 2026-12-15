import { expect, it } from "vitest";
import { glyph } from "./glyph.ts";

const series = [
  { x: 0, pdf: 0, cdf: 0 },
  { x: 5, pdf: 1, cdf: 0.5 },
  { x: 10, pdf: 0, cdf: 1 },
];

it("lleva el rango al ancho y el pico de la densidad arriba", () => {
  const g = glyph(series, { from: 0, to: 10 }, 100, 40);
  expect(g.x(0)).toBe(0);
  expect(g.x(10)).toBe(100);
  expect(g.line).toBe("M0,40L50,0L100,40");
});

it("sin serie no dibuja curva", () => {
  expect(glyph([], { from: 0, to: 1 }, 100, 40).line).toBe("");
});
