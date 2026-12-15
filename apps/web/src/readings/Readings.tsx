import type { Stats } from "@calc/core";
import { formatNumber } from "../format.ts";
import "./readings.css";

type ReadingsProps = { stats?: Stats | undefined; result?: string | undefined };

const items = [
  ["Media", "mean"],
  ["Varianza", "variance"],
  ["Desviación estándar", "stdDev"],
] as const;

/** Lecturas grabadas en el panel: número grande y etiqueta chica, en una línea. */
export function Readings({ stats, result }: ReadingsProps) {
  return (
    <div className="readings">
      <dl className="readings-line">
        {items.map(([label, key]) => (
          <div key={key} className="reading">
            <dd className="reading-value num">{stats ? formatNumber(stats[key]) : "–"}</dd>
            <dt className="reading-label">{label}</dt>
          </div>
        ))}
      </dl>
      {result && <p className="readings-result num">{result}</p>}
    </div>
  );
}
