import type { DistributionId } from "@calc/core";
import { distributions } from "@calc/distributions";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { type KeyboardEvent, useEffect, useLayoutEffect, useRef } from "react";
import { CHANGE, reducedMotion } from "../motion.ts";
import { Silhouette } from "./silhouettes.tsx";
import "./rail.css";

const order: DistributionId[] = ["uniform", "normal", "exponential", "gamma"];

type RailProps = { current: DistributionId; onSelect: (id: DistributionId) => void };

export function Rail({ current, onSelect }: RailProps) {
  const nav = useRef<HTMLElement>(null);
  const before = useRef<Flip.FlipState | null>(null);

  // Guarda dónde estaba el círculo activo antes de elegir otro.
  const choose = (id: DistributionId) => {
    if (nav.current && !reducedMotion()) {
      before.current = Flip.getState(nav.current.querySelectorAll("[data-flip-id]"));
    }
    onSelect(id);
  };

  // El círculo viaja al nuevo ítem, se estira un poco y su silueta se vuelve a dibujar.
  useLayoutEffect(() => {
    const state = before.current;
    before.current = null;
    const knob = nav.current?.querySelector<HTMLElement>(`[href="/${current}"] .rail-knob`);
    if (!state || !knob) return;
    Flip.from(state, { targets: knob, ease: CHANGE });
    gsap.fromTo(knob, { scaleY: 1.12 }, { scaleY: 1, ease: CHANGE });
    const path = knob.querySelector("path");
    const length = path?.getTotalLength?.() ?? 0;
    if (path && length)
      gsap.fromTo(
        path,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0 },
      );
  }, [current]);

  // Si el foco ya estaba en el riel, sigue al ítem elegido con las flechas.
  useEffect(() => {
    if (nav.current?.contains(document.activeElement)) {
      nav.current.querySelector<HTMLElement>(`[href="/${current}"]`)?.focus();
    }
  }, [current]);

  const onKeyDown = (event: KeyboardEvent) => {
    const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    const next = order[(order.indexOf(current) + delta + order.length) % order.length];
    if (next) choose(next);
  };

  return (
    <nav ref={nav} className="rail" aria-label="Distribuciones">
      {order.map((id) => {
        const active = id === current;
        const name = distributions[id].name;
        return (
          <a
            key={id}
            href={`/${id}`}
            className="rail-item"
            aria-label={name}
            aria-current={active ? "page" : undefined}
            tabIndex={active ? 0 : -1}
            onKeyDown={onKeyDown}
            onClick={(event) => {
              event.preventDefault();
              choose(id);
            }}
          >
            {active && <span className="rail-bridge" aria-hidden="true" />}
            <span className="rail-knob" data-flip-id={active ? "rail-active" : undefined}>
              <Silhouette id={id} />
            </span>
            <span className="rail-name" aria-hidden="true">
              {name}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
