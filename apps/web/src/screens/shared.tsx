import type { Point } from "@calc/core";
import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { formatNumber, formatTick } from "../format.ts";

export type ScreenProps = {
  data: Point[];
  range: { from: number; to: number };
  interval?: { from?: number | undefined; to?: number | undefined } | undefined;
  probability?: number | undefined;
  percentile?: { p: number; x: number } | undefined;
  summary: string;
};

/** Ejes y rejilla de las dos pantallas: mismo ancho de eje y para que se alineen al píxel. */
export const AXIS = {
  tick: { fill: "#8b949e", fontSize: 13 },
  axisLine: false,
  tickLine: false,
  tickFormatter: (v: number) => formatTick(v),
} as const;
export const Y_WIDTH = 56;
export const TRACE = "#3be8d0";
export const GRID = "rgb(255 255 255 / 0.08)";
export const SYNC = "dist";

/** F(x) más cercano en la serie. La API ya calculó la acumulada en cada punto. */
export function cdfAt(data: Point[], x: number): number {
  let best = data[0];
  for (const p of data) if (best && Math.abs(p.x - x) < Math.abs(best.x - x)) best = p;
  return best?.cdf ?? 0;
}

export function ScreenTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  const point = payload?.[0]?.payload as Point | undefined;
  if (!active || !point) return null;
  return (
    <div className="screen-tooltip num">
      <span>x {formatNumber(point.x)}</span>
      <span>f(x) {formatNumber(point.pdf)}</span>
      <span>F(x) {formatNumber(point.cdf)}</span>
    </div>
  );
}
