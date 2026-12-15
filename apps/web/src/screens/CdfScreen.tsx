import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "../format.ts";
import {
  AXIS,
  cdfAt,
  GRID,
  type ScreenProps,
  ScreenTooltip,
  SYNC,
  TRACE,
  Y_WIDTH,
} from "./shared.tsx";
import "./screen.css";

const GUIDE = { stroke: "rgb(255 255 255 / 0.45)", strokeDasharray: "4 4" };

export function CdfScreen({
  data,
  range,
  interval,
  probability,
  percentile,
  summary,
}: ScreenProps) {
  // F(x₁) y F(x₂): su diferencia es el área sombreada de la PDF.
  const low = interval?.from === undefined ? 0 : cdfAt(data, interval.from);
  const high = interval?.to === undefined ? 1 : cdfAt(data, interval.to);
  const bracketX = interval?.to ?? range.to;
  return (
    <figure className="screen screen-cdf">
      <figcaption className="sr-only">{summary}</figcaption>
      <div className="screen-scan" aria-hidden="true" />
      <ResponsiveContainer initialDimension={{ width: 640, height: 200 }}>
        <LineChart data={data} syncId={SYNC} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="x" type="number" domain={[range.from, range.to]} {...AXIS} />
          <YAxis width={Y_WIDTH} domain={[0, 1]} ticks={[0, 0.5, 1]} {...AXIS} />
          <Tooltip
            content={ScreenTooltip}
            cursor={{ stroke: "rgb(255 255 255 / 0.4)" }}
            isAnimationActive={false}
          />
          {interval && <ReferenceLine y={low} {...GUIDE} />}
          {interval && <ReferenceLine y={high} {...GUIDE} />}
          {interval && (
            <ReferenceLine
              segment={[
                { x: bracketX, y: low },
                { x: bracketX, y: high },
              ]}
              stroke={TRACE}
              strokeWidth={4}
              label={{
                // La altura dibujada sale de la serie. El número es el exacto de la API.
                value: formatNumber(probability ?? high - low),
                position: "right",
                fill: "#e6edf3",
                fontSize: 13,
              }}
            />
          )}
          {percentile && (
            <ReferenceLine
              segment={[
                { x: range.from, y: percentile.p },
                { x: percentile.x, y: percentile.p },
              ]}
              {...GUIDE}
            />
          )}
          {percentile && (
            <ReferenceLine
              segment={[
                { x: percentile.x, y: percentile.p },
                { x: percentile.x, y: 0 },
              ]}
              {...GUIDE}
            />
          )}
          <Line
            dataKey="cdf"
            type="linear"
            stroke={TRACE}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            activeDot={{ r: 4, fill: TRACE, stroke: "#161b22", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
