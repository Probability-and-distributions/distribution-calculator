export type Status = "ready" | "loading" | "error";

const text: Record<Status, string> = { ready: "Listo", loading: "Calculando", error: "Error" };

/** El estado no se ve: se anuncia a los lectores de pantalla. Un error se muestra en la gráfica. */
export function StatusLed({ state }: { state: Status }) {
  return (
    <p className="sr-only" aria-live="polite">
      {text[state]}
    </p>
  );
}
