import { type DistributionId, evaluateRequestSchema } from "@calc/core";
import { useState } from "react";

// ADR 0011: solo la normal y la exponencial tienen quantile. La API no lo expone en su ficha.
const withPercentile: DistributionId[] = ["normal", "exponential"];
export const hasPercentile = (id: DistributionId) => withPercentile.includes(id);

const percentileSchema = evaluateRequestSchema.shape.percentile.unwrap();

export function PercentileField({ onChange }: { onChange: (percentile?: number) => void }) {
  const [raw, setRaw] = useState("");
  const parsed = raw.trim() === "" ? undefined : percentileSchema.safeParse(Number(raw));
  const message = parsed && !parsed.success ? parsed.error.issues[0]?.message : undefined;

  return (
    <fieldset className="extra">
      <legend className="sr-only">Percentil</legend>
      <div className="param-field">
        <label htmlFor="percentile">Percentil</label>
        <input
          id="percentile"
          className="num"
          type="number"
          step="any"
          inputMode="decimal"
          placeholder="Entre 0 y 100"
          value={raw}
          aria-invalid={message !== undefined}
          aria-describedby={message ? "percentile-error" : undefined}
          onChange={(event) => {
            const value = event.target.value;
            setRaw(value);
            if (value.trim() === "") return onChange(undefined);
            const result = percentileSchema.safeParse(Number(value));
            if (result.success) onChange(result.data);
          }}
        />
      </div>
      {message && (
        <p id="percentile-error" className="param-error" role="alert">
          {message}
        </p>
      )}
    </fieldset>
  );
}
