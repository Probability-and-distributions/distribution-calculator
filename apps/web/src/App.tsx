import { distributions } from "@calc/distributions";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { type CSSProperties, lazy, Suspense, useMemo, useRef, useState } from "react";
import { ApiError, fieldErrors, useDistributions, useEvaluate } from "./api.ts";
import { formatNumber, intervalLabel } from "./format.ts";
import { DUR, MOTION_OK, STAGGER, useMorph, useTweened } from "./motion.ts";
import { IntervalFields } from "./params/IntervalFields.tsx";
import { INITIAL_PARAMS, ParamsPanel } from "./params/ParamsPanel.tsx";
import { hasPercentile, PercentileField } from "./params/PercentileField.tsx";
import { Rail } from "./rail/Rail.tsx";
import { Readings } from "./readings/Readings.tsx";
import { useDistributionId } from "./route.ts";
import { summary } from "./screens/summary.ts";
import { type Status, StatusLed } from "./status/StatusLed.tsx";
import "./instrument.css";

const EMPTY: never[] = [];

// Recharts pesa más que el resto del front. Las pantallas llegan en su propio archivo
// y mientras tanto se ven apagadas, con su alto reservado.
const PdfScreen = lazy(() =>
  import("./screens/PdfScreen.tsx").then((m) => ({ default: m.PdfScreen })),
);
const CdfScreen = lazy(() =>
  import("./screens/CdfScreen.tsx").then((m) => ({ default: m.CdfScreen })),
);
const screensOff = (
  <>
    <div className="screen screen-pdf" />
    <div className="screen screen-cdf" />
  </>
);

export function App() {
  const page = useRef<HTMLDivElement>(null);
  const [id, select] = useDistributionId();
  const dist = distributions[id];
  const infos = useDistributions();
  const info = infos.data?.find((d) => d.id === id);
  const [params, setParams] = useState<Record<string, number> | null>(null);
  const [interval, changeInterval] = useState<{ from?: number; to?: number }>();
  const [percentile, setPercentile] = useState<number>();
  const withP = hasPercentile(id) && percentile !== undefined;
  const body = params && {
    params,
    ...(interval && { interval }),
    ...(withP && { percentile }),
  };
  const [dragging, setDragging] = useState(false);
  const evaluation = useEvaluate(id, body);
  const error = evaluation.error ?? infos.error;
  const fieldError = evaluation.error?.status === 400 ? evaluation.error : undefined;
  const serverErrors = fieldError ? fieldErrors(fieldError.details) : {};
  const result = evaluation.data;
  const status: Status = error ? "error" : result && !evaluation.isFetching ? "ready" : "loading";
  // Un 400 ya se muestra en sus campos. Lo demás es un fallo del servidor o de la red.
  const screenError =
    error && !(error instanceof ApiError && error.status === 400)
      ? error instanceof ApiError
        ? error.message
        : "No hay conexión con la API."
      : undefined;
  const rawRange = result?.range ?? { from: 0, to: 1 };
  const rangeTarget = useMemo(() => [rawRange.from, rawRange.to], [rawRange.from, rawRange.to]);
  const [from = 0, to = 1] = useTweened(rangeTarget, !dragging);
  const range = { from, to };
  const series = useMorph(result?.series ?? EMPTY, !dragging);
  const hasData = series.length > 0;

  // Encendido: el cuerpo sube, el LED parpadea y una línea de escaneo cruza cada pantalla.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline()
          .from(".instrument", { y: 12, opacity: 0 })
          // repeat 4 con yoyo: parpadea dos veces y termina encendido.
          .from(".status-led", { opacity: 0, repeat: 4, yoyo: true, duration: 0.08 }, "<0.1")
          .fromTo(
            ".screen-scan",
            { xPercent: -100, opacity: 1 },
            { xPercent: 100, opacity: 0, duration: DUR.long, stagger: STAGGER * 3 },
            "<",
          );
      });
    },
    { scope: page },
  );

  // La primera curva se dibuja de izquierda a derecha.
  useGSAP(
    () => {
      if (!hasData) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        for (const path of gsap.utils.toArray<SVGPathElement>(
          ".recharts-curve.recharts-area-curve, .recharts-curve.recharts-line-curve",
        )) {
          const length = path.getTotalLength?.() ?? 0;
          if (!length) continue;
          gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length },
            {
              strokeDashoffset: 0,
              duration: DUR.long,
              clearProps: "strokeDasharray,strokeDashoffset",
            },
          );
        }
      });
    },
    { scope: page, dependencies: [hasData] },
  );
  const titles = (info?.parameters as { properties?: Record<string, { title?: string }> })
    ?.properties;
  const shown = Object.entries(result?.params ?? {}).map(([name, value]): [string, number] => [
    titles?.[name]?.title ?? name,
    Number(value),
  ]);
  const screen = {
    data: series,
    range,
    interval: body?.interval,
    probability: result?.probability,
    percentile:
      withP && result?.percentileValue !== undefined
        ? { p: (percentile ?? 0) / 100, x: result.percentileValue }
        : undefined,
  };
  const probabilityLine =
    body?.interval && result?.probability !== undefined
      ? `${intervalLabel(body.interval.from, body.interval.to)} = ${formatNumber(result.probability)}`
      : undefined;

  return (
    <div ref={page} className="page">
      <Rail
        current={id}
        onSelect={(next) => {
          setParams(null);
          setPercentile(undefined);
          select(next);
        }}
      />
      <main className="instrument">
        <header className="instrument-head">
          <div>
            <h1 className="instrument-title">{dist.name}</h1>
            <p className="instrument-support num">{info?.support ?? dist.support}</p>
          </div>
          <StatusLed state={status} />
        </header>
        <div className="instrument-grid">
          <div className="controls">
            {info ? (
              <ParamsPanel
                key={id}
                info={info}
                serverErrors={serverErrors}
                onValid={(params, dragging) => {
                  setDragging(dragging);
                  setParams(params);
                }}
              />
            ) : (
              // Reserva el alto del panel mientras llega la lista, para que nada salte.
              <div
                className="params params-pending"
                style={{ "--count": Object.keys(INITIAL_PARAMS[id]).length } as CSSProperties}
              />
            )}
            <IntervalFields onChange={changeInterval} />
            {hasPercentile(id) && (
              <PercentileField key={`percentile-${id}`} onChange={setPercentile} />
            )}
          </div>
          <div className="screens">
            <Suspense fallback={screensOff}>
              <PdfScreen
                {...screen}
                summary={summary("Densidad", dist.name, shown, range)}
                error={screenError}
                onRetry={() => {
                  infos.refetch();
                  evaluation.refetch();
                }}
              />
              <CdfScreen {...screen} summary={summary("Acumulada", dist.name, shown, range)} />
            </Suspense>
            <Readings stats={result?.stats} result={probabilityLine} animate={!dragging} />
          </div>
        </div>
      </main>
    </div>
  );
}
