import type { Point } from "@calc/core";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useEffect, useMemo, useRef, useState } from "react";

gsap.registerPlugin(Flip, Draggable, InertiaPlugin, useGSAP);

/** Lenguaje de movimiento. Ver docs/diseno-web.md y el ADR 0012. */
export const DUR = { short: 0.2, medium: 0.45, long: 0.9 } as const;
export const STAGGER = 0.04;
export const BOUNCE = "elastic.out(1, 0.6)";
export const CHANGE = "power2.inOut";
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
gsap.defaults({ ease: "power3.out", duration: DUR.medium });

export const reducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lleva una lista de números a su nuevo valor en 0.45 s. Sin animar, o si cambia la longitud,
 * devuelve el destino tal cual. El destino debe ser estable entre renders, con useMemo.
 * Si llega otro destino a la mitad, parte de donde va.
 */
export function useTweened(target: number[], animate: boolean): number[] {
  const current = useRef(target);
  const [frame, setFrame] = useState<number[] | null>(null);
  const tweening =
    animate &&
    !reducedMotion() &&
    current.current !== target &&
    current.current.length === target.length;

  useEffect(() => {
    const from = current.current;
    if (!tweening) {
      current.current = target;
      setFrame(null);
      return;
    }
    const progress = { t: 0 };
    const tween = gsap.to(progress, {
      t: 1,
      ease: CHANGE,
      onUpdate: () => {
        const next = from.map((f, i) => f + ((target[i] ?? f) - f) * progress.t);
        current.current = next;
        setFrame(next);
      },
      onComplete: () => {
        current.current = target;
        setFrame(null);
      },
    });
    return () => {
      tween.kill();
    };
  }, [target, tweening]);

  return tweening ? (frame ?? current.current) : target;
}

/** La curva pasa de su forma vieja a la nueva punto por punto: x, pdf y cdf. */
export function useMorph(data: Point[], animate: boolean): Point[] {
  const flat = useMemo(() => data.flatMap((p) => [p.x, p.pdf, p.cdf]), [data]);
  const shown = useTweened(flat, animate);
  return useMemo(() => {
    if (shown === flat) return data;
    // Durante la transición basta 1 de cada 2 puntos: cuesta la mitad de render por cuadro.
    const out: Point[] = [];
    for (let i = 0; i < shown.length; i += 6) {
      out.push({ x: shown[i] ?? 0, pdf: shown[i + 1] ?? 0, cdf: shown[i + 2] ?? 0 });
    }
    return out;
  }, [shown, flat, data]);
}
