import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";
import { BOUNCE, MOTION_OK } from "../motion.ts";
import "./status.css";

export type Status = "ready" | "loading" | "error";

const text: Record<Status, string> = { ready: "Listo", loading: "Calculando", error: "Error" };

/** El estado nunca depende solo del color: el texto va en una región que se anuncia. */
export function StatusLed({ state }: { state: Status }) {
  const led = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        if (state === "loading") gsap.to(led.current, { opacity: 0.3, repeat: -1, yoyo: true });
        if (state === "error") gsap.fromTo(led.current, { x: -4 }, { x: 0, ease: BOUNCE });
      });
    },
    { dependencies: [state], revertOnUpdate: true },
  );
  return (
    <div className="status" data-state={state}>
      <span ref={led} className="status-led" aria-hidden="true" />
      <span aria-live="polite">{text[state]}</span>
    </div>
  );
}
