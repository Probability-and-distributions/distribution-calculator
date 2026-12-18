import { useState } from "react";
import { sanitize } from "./sanitize.ts";

type Interval = { from?: number; to?: number };

const read = (value: string) => (value.trim() === "" ? undefined : Number(value));

/** Cualquier extremo puede ir vacío, como dice docs/api.md. Desde debe ser menor que hasta. */
export function IntervalFields({ onChange }: { onChange: (interval?: Interval) => void }) {
  const [raw, setRaw] = useState({ from: "", to: "" });
  const from = read(raw.from);
  const to = read(raw.to);
  const invalid = from !== undefined && to !== undefined && !(from < to);

  const update = (key: "from" | "to", value: string) => {
    const next = { ...raw, [key]: value };
    setRaw(next);
    const f = read(next.from);
    const t = read(next.to);
    if (f !== undefined && t !== undefined && !(f < t)) return;
    if (f === undefined && t === undefined) return onChange(undefined);
    onChange({ ...(f !== undefined && { from: f }), ...(t !== undefined && { to: t }) });
  };

  return (
    <fieldset className="extra">
      <legend>Probabilidad de un intervalo</legend>
      <div className="extra-row">
        {(["from", "to"] as const).map((key) => (
          <div key={key} className="param-field">
            <label htmlFor={`interval-${key}`}>{key === "from" ? "Desde" : "Hasta"}</label>
            <input
              id={`interval-${key}`}
              className="num"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={raw[key]}
              aria-invalid={invalid}
              aria-describedby={invalid ? "interval-error" : undefined}
              onChange={(event) =>
                update(key, sanitize(event.target.value, { negative: true, integer: false }))
              }
            />
          </div>
        ))}
      </div>
      {invalid && (
        <p id="interval-error" className="param-error" role="alert">
          Desde debe ser menor que hasta
        </p>
      )}
    </fieldset>
  );
}
