import type { Stats } from "@calc/core";
import { useMemo } from "react";
import { formatNumber } from "../format.ts";
import { useTweened } from "../motion.ts";
import "./readings.css";

type ReadingsProps = { stats?: Stats | undefined; result?: string | undefined; animate: boolean };

const ZEROS = [0, 0, 0];

const items = [
  ["Media", "mean"],
  ["Varianza", "variance"],
  ["Desviación estándar", "stdDev"],
] as const;

/** Lecturas grabadas en el panel: número grande y etiqueta chica, en una línea. */
export function Readings({ stats, result, animate }: ReadingsProps) {
  // Los números cuentan hacia su valor nuevo. Al encender, desde 0. Al arrastrar, cambian directo.
  const target = useMemo(
    () => (stats ? [stats.mean, stats.variance, stats.stdDev] : ZEROS),
    [stats],
  );
  const shown = useTweened(target, animate);
  return (
    <div className="readings">
      <dl className="readings-line">
        {items.map(([label, key], i) => (
          <div key={key} className="reading">
            <dd className="reading-value num">
              {stats ? formatNumber(shown[i] ?? stats[key]) : "–"}
            </dd>
            <dt className="reading-label">{label}</dt>
          </div>
        ))}
      </dl>
      {result && <p className="readings-result num">{result}</p>}
    </div>
  );
}
