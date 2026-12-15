import "./status.css";

export type Status = "ready" | "loading" | "error";

const text: Record<Status, string> = { ready: "Listo", loading: "Calculando", error: "Error" };

/** El estado nunca depende solo del color: el texto va en una región que se anuncia. */
export function StatusLed({ state }: { state: Status }) {
  return (
    <div className="status" data-state={state}>
      <span className="status-led" aria-hidden="true" />
      <span aria-live="polite">{text[state]}</span>
    </div>
  );
}
