import type { Point } from "@calc/core";

/** Escala la densidad a un rectángulo de w por h, con el pico arriba, para el dibujo de cada estadístico. */
export function glyph(series: Point[], range: { from: number; to: number }, w: number, h: number) {
  const span = range.to - range.from || 1;
  const peak = Math.max(...series.map((p) => p.pdf), 0) || 1;
  const x = (v: number) => ((v - range.from) / span) * w;
  const y = (pdf: number) => h - (pdf / peak) * h;
  const line = series.map((p, i) => `${i ? "L" : "M"}${x(p.x)},${y(p.pdf)}`).join("");
  return { x, line };
}
