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
  const dot = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  // La pestaña se desliza al ítem activo y su círculo se encoge en el camino.
  // Al cargar y al cambiar de tamaño, salta.
  useGSAP(
    () => {
      const place = (slide: boolean) => {
        const item = nav.current?.querySelector<HTMLElement>(`[href="/${current}"]`);
        if (!item || !tab.current) return;
        gsap.set(tab.current, { width: item.offsetWidth, height: item.offsetHeight });
        const to = { x: item.offsetLeft, y: item.offsetTop };
        gsap.killTweensOf([tab.current, dot.current]);
        if (!slide || reducedMotion()) {
          gsap.set(tab.current, to);
          gsap.set(dot.current, { scale: 1 });
          return;
        }
        gsap
          .timeline()
          .to(tab.current, { ...to, duration: 0.55, ease: "power3.inOut" }, 0)
          .to(dot.current, { scale: 0.4, duration: 0.22, ease: "power2.in" }, 0)
          .to(dot.current, { scale: 1, duration: 0.4, ease: "power3.out" }, 0.28);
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
        <span ref={dot} className="rail-tab-dot" />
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
