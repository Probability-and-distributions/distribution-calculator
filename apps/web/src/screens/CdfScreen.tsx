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
  ACCENT,
  AXIS,
  cdfAt,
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

const GUIDE = { stroke: INK_SOFT, strokeOpacity: 0.5, strokeDasharray: "4 4" };
const WARM_GUIDE = { ...GUIDE, stroke: WARM, strokeOpacity: 0.8 };

export function CdfScreen({
  data,
  range,
  interval,
  probability,
  percentile,
  curve,
  summary,
}: ScreenProps) {
  // F(x₁) y F(x₂): su diferencia es el área sombreada de la PDF.
  const low = interval?.from === undefined ? 0 : cdfAt(data, interval.from);
  const high = interval?.to === undefined ? 1 : cdfAt(data, interval.to);
  const bracketX = interval?.to ?? range.to;
  return (
    <figure className="screen screen-cdf">
      <figcaption className="sr-only">{summary}</figcaption>
      <ResponsiveContainer initialDimension={{ width: 640, height: 200 }}>
        <LineChart data={data} syncId={SYNC} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="x" type="number" domain={[range.from, range.to]} {...AXIS} />
          <YAxis width={Y_WIDTH} domain={[0, 1]} ticks={[0, 0.5, 1]} {...AXIS} />
          <Tooltip
            content={ScreenTooltip}
            cursor={{ stroke: INK_SOFT, strokeOpacity: 0.5, strokeDasharray: "2 4" }}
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
              stroke={ACCENT}
              strokeWidth={3}
              strokeLinecap="round"
              label={{
                // La altura dibujada sale de la serie. El número es el exacto de la API.
                value: formatNumber(probability ?? high - low),
                position: "right",
                fill: INK,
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
              {...WARM_GUIDE}
            />
          )}
          {percentile && (
            <ReferenceLine
              segment={[
                { x: percentile.x, y: percentile.p },
                { x: percentile.x, y: 0 },
              ]}
              {...WARM_GUIDE}
            />
          )}
          <Line
            dataKey="cdf"
            type={curve}
            stroke={INK}
            {...STROKE}
            dot={false}
            isAnimationActive={false}
            activeDot={{ r: 4, fill: INK, stroke: SURFACE, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
