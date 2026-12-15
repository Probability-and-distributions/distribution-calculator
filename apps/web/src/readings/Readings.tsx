import type { Stats } from "@calc/core";
import { useMemo } from "react";
import { formatNumber } from "../format.ts";
import { Formula } from "../formula/Formula.tsx";
import { useTweened } from "../motion.ts";
import "./readings.css";

type ReadingsProps = {
  stats?: Stats | undefined;
  formulas: { mean: string; variance: string; stdDev: string };
  animate: boolean;
};

const ZEROS = [0, 0, 0];

const items = [
  ["Media", "mean"],
  ["Varianza", "variance"],
  ["Desviación estándar", "stdDev"],
] as const;

/** Una tarjeta por estadístico: nombre, fórmula y valor grande. */
export function Readings({ stats, formulas, animate }: ReadingsProps) {
  // Los números cuentan hacia su valor nuevo. Al encender, desde 0. Al arrastrar, cambian directo.
  const target = useMemo(
    () => (stats ? [stats.mean, stats.variance, stats.stdDev] : ZEROS),
    [stats],
  );
  const shown = useTweened(target, animate);
  return (
    <div className="stats">
      {items.map(([label, key], i) => (
        <section key={key} className="stat" aria-labelledby={`${key}-label`}>
          <h2 id={`${key}-label`} className="stat-label">
            {label}
          </h2>
          <Formula tex={formulas[key]} className="stat-formula" />
          <p className="stat-value num">{stats ? formatNumber(shown[i] ?? stats[key]) : "–"}</p>
        </section>
      ))}
    </div>
  );
}
