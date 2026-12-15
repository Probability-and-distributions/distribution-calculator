import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "../format.ts";
import {
  ACCENT,
  AXIS,
  GRID,
  INK,
  INK_SOFT,
  type ScreenProps,
  ScreenTooltip,
  STROKE,
  SURFACE,
  SYNC,
  WARM,
  Y_WIDTH,
} from "./shared.tsx";
import "./screen.css";

type PdfScreenProps = ScreenProps & { error?: string | undefined; onRetry: () => void };

export function PdfScreen({
  data,
  range,
  interval,
  percentile,
  curve,
  summary,
  error,
  onRetry,
}: PdfScreenProps) {
  const from = interval?.from ?? range.from;
  const to = interval?.to ?? range.to;
  // La banda es la misma curva recortada al intervalo, para sombrear solo bajo ella.
  const rows = interval
    ? data.map((p) => ({ ...p, band: p.x >= from && p.x <= to ? p.pdf : null }))
    : data;
  return (
    <figure className="screen screen-pdf">
      <figcaption className="sr-only">{summary}</figcaption>
      {error && (
        <div className="screen-error" role="alert">
          <p>{error}</p>
          <button type="button" className="button" onClick={onRetry}>
            Reintentar
          </button>
        </div>
      )}
      <ResponsiveContainer initialDimension={{ width: 640, height: 300 }}>
        <AreaChart data={rows} syncId={SYNC} margin={{ top: 24, right: 16, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="pdf-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={INK} stopOpacity={0.16} />
              <stop offset="100%" stopColor={INK} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="band-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACCENT} stopOpacity={0.6} />
              <stop offset="100%" stopColor={ACCENT} stopOpacity={0.12} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="x" type="number" domain={[range.from, range.to]} {...AXIS} />
          <YAxis width={Y_WIDTH} tickCount={4} {...AXIS} />
          <Tooltip
            content={ScreenTooltip}
            cursor={{ stroke: INK_SOFT, strokeOpacity: 0.5, strokeDasharray: "2 4" }}
            isAnimationActive={false}
          />
          <Area
            dataKey="pdf"
            type={curve}
            stroke={INK}
            {...STROKE}
            fill="url(#pdf-fill)"
            isAnimationActive={false}
            activeDot={{ r: 4, fill: INK, stroke: SURFACE, strokeWidth: 2 }}
          />
          {interval && (
            <Area
              dataKey="band"
              type={curve}
              stroke="none"
              fill="url(#band-fill)"
              isAnimationActive={false}
              activeDot={false}
              tooltipType="none"
            />
          )}
          {percentile && (
            <ReferenceLine
              x={percentile.x}
              stroke={WARM}
              strokeWidth={1.5}
              label={{
                value: `x = ${formatNumber(percentile.x)}`,
                position: "top",
                fill: WARM,
                fontSize: 13,
              }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
}
