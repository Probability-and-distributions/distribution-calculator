import { formatNumber, intervalLabel } from "../format.ts";
import { Formula } from "../formula/Formula.tsx";
import { intervalFormula } from "../formula/formulas.ts";

type ProbabilityProps = {
  interval?: { from?: number | undefined; to?: number | undefined } | undefined;
  probability?: number | undefined;
};

/** La pieza que rompe la esquina de la densidad: el resultado del intervalo. */
export function Probability({ interval, probability }: ProbabilityProps) {
  const ready = interval !== undefined && probability !== undefined;
  return (
    <section
      className={`probability${ready ? "" : " probability-empty"}`}
      aria-label="Probabilidad del intervalo"
      aria-live="polite"
    >
      {ready ? (
        <>
          <p className="probability-label num">{intervalLabel(interval.from, interval.to)}</p>
          <p className="probability-value num">{formatNumber(probability)}</p>
          <Formula tex={`= ${intervalFormula}`} className="probability-formula" />
        </>
      ) : (
        <p className="probability-hint">Escribe un intervalo para ver su probabilidad.</p>
      )}
    </section>
  );
}
