import type { Point, Stats } from "@calc/core";
import { useMemo } from "react";
import { formatNumber } from "../format.ts";
import { Formula } from "../formula/Formula.tsx";
import { useTweened } from "../motion.ts";
import { glyph } from "./glyph.ts";
import "./readings.css";

type ReadingsProps = {
  stats?: Stats | undefined;
  formulas: { mean: string; variance: string; stdDev: string };
  series: Point[];
  range: { from: number; to: number };
  animate: boolean;
};

const W = 160;
const H = 56;

const ZEROS = [0, 0, 0];

const items = [
  ["Media", "mean"],
  ["Varianza", "variance"],
  ["Desviación estándar", "stdDev"],
] as const;

/** Una tarjeta por estadístico: nombre, fórmula y valor grande. */
export function Readings({ stats, formulas, series, range, animate }: ReadingsProps) {
  // Los números cuentan hacia su valor nuevo. Al encender, desde 0. Al arrastrar, cambian directo.
  const target = useMemo(
    () => (stats ? [stats.mean, stats.variance, stats.stdDev] : ZEROS),
    [stats],
  );
  const shown = useTweened(target, animate);
  const [mean = 0, , sd = 0] = shown;
  const g = glyph(series, range, W, H);
  // Lo que significa cada número sobre la curva: dónde está μ, el cuadrado de lado σ y la banda μ ± σ.
  const side = Math.min(Math.max(g.x(mean + sd) - g.x(mean), 0), H);
  const marks = {
    mean: <line className="glyph-mark" x1={g.x(mean)} x2={g.x(mean)} y1={0} y2={H} />,
    variance: <rect className="glyph-fill" x={g.x(mean)} y={H - side} width={side} height={side} />,
    stdDev: (
      <rect
        className="glyph-fill"
        x={g.x(mean - sd)}
        y={0}
        width={Math.max(g.x(mean + sd) - g.x(mean - sd), 0)}
        height={H}
      />
    ),
  };
  return (
    <div className="stats">
      {items.map(([label, key], i) => (
        <section key={key} className="stat" aria-labelledby={`${key}-label`}>
          <h2 id={`${key}-label`} className="stat-label">
            {label}
          </h2>
          <Formula tex={formulas[key]} className="stat-formula" />
          <p className="stat-value num">{stats ? formatNumber(shown[i] ?? stats[key]) : "–"}</p>
          <svg
            className="stat-glyph"
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="xMaxYMax meet"
            aria-hidden="true"
          >
            {stats && marks[key]}
            <path className="glyph-curve" d={g.line} />
          </svg>
        </section>
      ))}
    </div>
  );
}
