import type { DistributionId } from "@calc/core";
import { distributions } from "@calc/distributions";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { type KeyboardEvent, useEffect, useRef } from "react";
import { reducedMotion } from "../motion.ts";
import { Silhouette } from "./silhouettes.tsx";
import "./rail.css";

const order: DistributionId[] = ["uniform", "normal", "exponential", "gamma"];

type RailProps = { current: DistributionId; onSelect: (id: DistributionId) => void };

export function Rail({ current, onSelect }: RailProps) {
  const nav = useRef<HTMLElement>(null);
  const tab = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  // La pestaña es una sola pieza que se desliza al ítem activo. Al cargar y al cambiar de tamaño, salta.
  useGSAP(
    () => {
      const place = (slide: boolean) => {
        const item = nav.current?.querySelector<HTMLElement>(`[href="/${current}"]`);
        if (!item || !tab.current) return;
        gsap.set(tab.current, { width: item.offsetWidth, height: item.offsetHeight });
        const to = { x: item.offsetLeft, y: item.offsetTop };
        if (slide && !reducedMotion()) {
          gsap.to(tab.current, { ...to, duration: 0.5, ease: "power3.inOut", overwrite: true });
        } else gsap.set(tab.current, to);
      };
      place(placed.current);
      placed.current = true;
      const onResize = () => place(false);
      addEventListener("resize", onResize);
      return () => removeEventListener("resize", onResize);
    },
    { dependencies: [current], scope: nav },
  );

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
    if (next) onSelect(next);
  };

  return (
    <nav ref={nav} className="rail" aria-label="Distribuciones">
      <span ref={tab} className="rail-tab" aria-hidden="true">
        <span className="rail-tab-dot" />
      </span>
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
              onSelect(id);
            }}
          >
            <span className="rail-knob">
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
