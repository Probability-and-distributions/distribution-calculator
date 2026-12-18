import { type DistributionId, evaluateRequestSchema } from "@calc/core";
import { useState } from "react";
import { sanitize } from "./sanitize.ts";

// ADR 0011: solo la normal y la exponencial tienen quantile. La API no lo expone en su ficha.
const withPercentile: DistributionId[] = ["normal", "exponential"];
export const hasPercentile = (id: DistributionId) => withPercentile.includes(id);

const percentileSchema = evaluateRequestSchema.shape.percentile.unwrap();

type PercentileFieldProps = {
  onChange: (percentile?: number) => void;
  serverError?: string | undefined;
};

export function PercentileField({ onChange, serverError }: PercentileFieldProps) {
  const [raw, setRaw] = useState("");
  const parsed = raw.trim() === "" ? undefined : percentileSchema.safeParse(Number(raw));
  const message = parsed && !parsed.success ? parsed.error.issues[0]?.message : serverError;

  return (
    <fieldset className="extra">
      <legend className="sr-only">Percentil</legend>
      <div className="param-field">
        <label htmlFor="percentile">Percentil</label>
        <input
          id="percentile"
          className="num"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Entre 0 y 100"
          value={raw}
          aria-invalid={message !== undefined}
          aria-describedby={message ? "percentile-error" : undefined}
          onChange={(event) => {
            const value = sanitize(event.target.value, { negative: false, integer: false });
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
