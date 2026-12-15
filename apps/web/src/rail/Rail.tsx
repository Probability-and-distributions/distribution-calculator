import type { DistributionId } from "@calc/core";
import { distributions } from "@calc/distributions";
import { type KeyboardEvent, useEffect, useRef } from "react";
import { Silhouette } from "./silhouettes.tsx";
import "./rail.css";

const order: DistributionId[] = ["uniform", "normal", "exponential", "gamma"];

type RailProps = { current: DistributionId; onSelect: (id: DistributionId) => void };

export function Rail({ current, onSelect }: RailProps) {
  const nav = useRef<HTMLElement>(null);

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
