import { describe, expect, it } from "vitest";
import { linspace } from "./grid.js";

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
