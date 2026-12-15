import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { type KeyboardEvent, useEffect, useRef } from "react";
import { BOUNCE, reducedMotion } from "../motion.ts";
import "./knob.css";

/** Grados de giro por cada paso. La perilla es un encoder: el valor sale del giro acumulado. */
const DEG_PER_STEP = 36;

type KnobProps = {
  label: string;
  value: number;
  onChange: (value: number, dragging: boolean) => void;
  step: number;
  min?: number;
  max?: number;
};

// toFixed(10) quita el ruido de coma flotante, como 1.1000000000000001.
const clean = (n: number) => Number(n.toFixed(10));

export function Knob({ label, value, onChange, step, min, max }: KnobProps) {
  const dial = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  // Un paso entero, como el de α, no se parte con Shift.
  const fine = Number.isInteger(step) ? step : step / 10;
  const bounded = min !== undefined && max !== undefined;
  const clamp = (n: number) => clean(Math.min(max ?? n, Math.max(min ?? n, n)));
  const latest = useRef({ value, clamp, onChange });
  latest.current = { value, clamp, onChange };

  // Fuera del arrastre, la marca sigue al valor, también cuando se escribe en el campo.
  useEffect(() => {
    if (!dragging.current) gsap.set(dial.current, { rotation: (value / step) * DEG_PER_STEP });
  }, [value, step]);

  useGSAP(() => {
    const toValue = (rotation: number, shift: boolean) => {
      const unit = shift ? fine : step;
      return latest.current.clamp(Math.round((rotation / DEG_PER_STEP) * (step / unit)) * unit);
    };
    const emit = (isDragging: boolean) => {
      const rotation = drag?.rotation ?? 0;
      const shift = drag?.pointerEvent?.shiftKey ?? false;
      latest.current.onChange(toValue(rotation, shift), isDragging);
    };
    const settle = () => {
      dragging.current = false;
      emit(false);
      // Rebote corto al soltar, como una perilla física.
      if (!reducedMotion()) gsap.fromTo(dial.current, { scale: 0.94 }, { scale: 1, ease: BOUNCE });
    };
    const [drag] = Draggable.create(dial.current, {
      type: "rotation",
      inertia: !reducedMotion(),
      // La inercia es un gesto corto. Más larga, retrasa la petición que espera a que pare.
      maxDuration: 0.6,
      ...(bounded && { snap: (r: number) => Math.round(r / DEG_PER_STEP) * DEG_PER_STEP }),
      onPress: () => {
        dragging.current = true;
      },
      onDrag: () => emit(true),
      onThrowUpdate: () => emit(true),
      onRelease: () => {
        if (!drag?.tween?.isActive()) settle();
      },
      onThrowComplete: settle,
    });

    const el = dial.current;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit = event.shiftKey ? fine : step;
      const { value: v, clamp: c, onChange: change } = latest.current;
      change(c(v + (event.deltaY < 0 ? unit : -unit)), false);
    };
    el?.addEventListener("wheel", onWheel, { passive: false });
    return () => el?.removeEventListener("wheel", onWheel);
  }, [step, fine, bounded]);

  const onKeyDown = (event: KeyboardEvent) => {
    const unit = event.shiftKey ? fine : step;
    const keys: Record<string, number | undefined> = {
      ArrowUp: value + unit,
      ArrowRight: value + unit,
      ArrowDown: value - unit,
      ArrowLeft: value - unit,
      Home: bounded ? min : undefined,
      End: bounded ? max : undefined,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(clamp(next), false);
  };

  return (
    <div className={bounded ? "knob knob-notched" : "knob"}>
      <div
        className="knob-ring"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={value}
        aria-valuetext={`${label} ${value}`}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={onKeyDown}
      >
        <div ref={dial} className="knob-dial">
          <span className="knob-mark" />
        </div>
      </div>
    </div>
  );
}
