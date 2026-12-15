import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber, intervalLabel } from "../format.ts";
import { AXIS, GRID, type ScreenProps, ScreenTooltip, SYNC, TRACE, Y_WIDTH } from "./shared.tsx";
import "./screen.css";

type PdfScreenProps = ScreenProps & { error?: string | undefined; onRetry: () => void };

export function PdfScreen({
  data,
  range,
  interval,
  probability,
  percentile,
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
      <div className="screen-scan" aria-hidden="true" />
      {error && (
        <div className="screen-error" role="alert">
          <p>{error}</p>
          <button type="button" className="button" onClick={onRetry}>
            Reintentar
          </button>
        </div>
      )}
      <ResponsiveContainer initialDimension={{ width: 640, height: 300 }}>
        <AreaChart data={rows} syncId={SYNC} margin={{ top: 32, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="x" type="number" domain={[range.from, range.to]} {...AXIS} />
          <YAxis width={Y_WIDTH} tickCount={4} {...AXIS} />
          <Tooltip
            content={ScreenTooltip}
            cursor={{ stroke: "rgb(255 255 255 / 0.4)" }}
            isAnimationActive={false}
          />
          <Area
            dataKey="pdf"
            type="linear"
            stroke={TRACE}
            strokeWidth={2}
            fill={TRACE}
            fillOpacity={0.15}
            isAnimationActive={false}
            activeDot={{ r: 4, fill: TRACE, stroke: "#161b22", strokeWidth: 2 }}
          />
          {interval && (
            <Area
              dataKey="band"
              type="linear"
              stroke="none"
              fill={TRACE}
              fillOpacity={0.4}
              isAnimationActive={false}
              activeDot={false}
              tooltipType="none"
            />
          )}
          {interval && probability !== undefined && (
            <ReferenceArea
              x1={from}
              x2={to}
              fill="none"
              label={{
                value: `${intervalLabel(interval.from, interval.to)} = ${formatNumber(probability)}`,
                position: "insideTop",
                fill: "#e6edf3",
                fontSize: 13,
                offset: -24,
              }}
            />
          )}
          {percentile && (
            <ReferenceLine
              x={percentile.x}
              stroke={TRACE}
              strokeDasharray="4 4"
              label={{
                value: `x = ${formatNumber(percentile.x)}`,
                position: "top",
                fill: "#e6edf3",
                fontSize: 13,
              }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
}
