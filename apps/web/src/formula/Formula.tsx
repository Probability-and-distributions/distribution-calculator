import { useEffect, useRef } from "react";
import "./formula.css";

type FormulaProps = { tex: string; className?: string };

/** KaTeX y sus fuentes llegan en su propio archivo, después de lo principal. */
export function Formula({ tex, className = "" }: FormulaProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let live = true;
    import("./render.ts").then(({ renderTex }) => {
      if (live && ref.current) renderTex(tex, ref.current);
    });
    return () => {
      live = false;
    };
  }, [tex]);
  return <span ref={ref} className={`formula ${className}`} />;
}
