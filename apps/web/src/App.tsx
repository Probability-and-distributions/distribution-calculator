import { distributions } from "@calc/distributions";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { type CSSProperties, lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, fieldErrors, useDistributions, useEvaluate } from "./api.ts";
import { Formula } from "./formula/Formula.tsx";
import { cdfFormula, formulas, stdDevFormula } from "./formula/formulas.ts";
import { reducedMotion, useMorph, useTweened } from "./motion.ts";
import { IntervalFields } from "./params/IntervalFields.tsx";
import { INITIAL_PARAMS, ParamsPanel } from "./params/ParamsPanel.tsx";
import { hasPercentile, PercentileField } from "./params/PercentileField.tsx";
import { Rail } from "./rail/Rail.tsx";
import { Probability } from "./readings/Probability.tsx";
import { Readings } from "./readings/Readings.tsx";
import { useDistributionId } from "./route.ts";
import { summary } from "./screens/summary.ts";
import { playClick } from "./sound.ts";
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
const screenOff = <div className="screen" />;

export function App() {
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
  // Mientras llega la distribución nueva, la anterior no se muestra con el título nuevo.
  const result = evaluation.data?.id === id ? evaluation.data : undefined;
  // La curva de otra distribución no se transforma en esta: se dibuja de nuevo.
  const drawn = useRef<string | undefined>(undefined);
  const fresh = result !== undefined && drawn.current !== result.id;
  useEffect(() => {
    if (result) drawn.current = result.id;
  });
  const status: Status = error ? "error" : result && !evaluation.isFetching ? "ready" : "loading";
  // Un 400 ya se muestra en sus campos. Lo demás es un fallo del servidor o de la red.
  const screenError =
    error && !(error instanceof ApiError && error.status === 400)
      ? error instanceof ApiError
        ? error.message
        : "No hay conexión con la API."
      : undefined;
  const rawRange = result?.range ?? evaluation.data?.range ?? { from: 0, to: 1 };
  const rangeTarget = useMemo(() => [rawRange.from, rawRange.to], [rawRange.from, rawRange.to]);
  const [from = 0, to = 1] = useTweened(rangeTarget, !dragging && !fresh);
  const range = { from, to };
  const series = useMorph(result?.series ?? EMPTY, !dragging && !fresh);

  const titles = (info?.parameters as { properties?: Record<string, { title?: string }> })
    ?.properties;
  const shown = Object.entries(result?.params ?? {}).map(([name, value]): [string, number] => [
    titles?.[name]?.title ?? name,
    Number(value),
  ]);
  const screen = {
    data: series,
    curve: id === "uniform" ? ("linear" as const) : ("monotoneX" as const),
    range,
    interval: body?.interval,
    probability: result?.probability,
    percentile:
      withP && result?.percentileValue !== undefined
        ? { p: (percentile ?? 0) / 100, x: result.percentileValue }
        : undefined,
  };
  const tex = formulas[id];

  // Al cambiar de distribución, lo nuevo entra en cascada mientras la curva se transforma.
  // Al cargar no: el título debe verse de inmediato.
  const page = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);
  useGSAP(
    () => {
      if (!loaded.current || reducedMotion()) {
        loaded.current = true;
        return;
      }
      gsap.fromTo(
        [".panel-body > *", ".card-head", ".stat"],
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.04, clearProps: "all", overwrite: true },
      );
    },
    { dependencies: [id], scope: page },
  );

  // Cada curva nueva se dibuja de izquierda a derecha. Se anima un recorte y no los datos,
  // así Recharts no vuelve a renderizar en cada cuadro.
  useGSAP(
    () => {
      if (!fresh || reducedMotion()) return;
      gsap.fromTo(
        ".screen",
        { clipPath: "inset(0% 100% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.9,
          ease: "power2.inOut",
          clearProps: "clipPath",
        },
      );
    },
    { dependencies: [fresh], scope: page },
  );

  return (
    <div ref={page} className="page">
      <aside className="panel">
        <Rail
          current={id}
          onSelect={(next) => {
            if (next === id) return;
            playClick();
            setParams(null);
            setPercentile(undefined);
            select(next);
          }}
        />
        <div className="panel-body">
          <header className="panel-head">
            <h1 className="panel-title">{dist.name}</h1>
            <p className="panel-support num">Soporte {info?.support ?? dist.support}</p>
            <StatusLed state={status} />
          </header>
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
            <PercentileField
              key={`percentile-${id}`}
              onChange={setPercentile}
              serverError={serverErrors.percentile}
            />
          )}
        </div>
      </aside>
      <main className="board">
        <section className="card card-pdf" aria-labelledby="pdf-title">
          <header className="card-head">
            <h2 id="pdf-title" className="card-title">
              Densidad
            </h2>
            <Formula tex={tex.pdf} className="card-formula" />
          </header>
          <Suspense fallback={screenOff}>
            <PdfScreen
              {...screen}
              summary={summary("Densidad", dist.name, shown, range)}
              error={screenError}
              onRetry={() => {
                infos.refetch();
                evaluation.refetch();
              }}
            />
          </Suspense>
          <Probability interval={body?.interval} probability={result?.probability} />
        </section>
        <section className="card card-cdf" aria-labelledby="cdf-title">
          <header className="card-head">
            <h2 id="cdf-title" className="card-title">
              Acumulada
            </h2>
            <Formula tex={cdfFormula} className="card-formula" />
          </header>
          <Suspense fallback={screenOff}>
            <CdfScreen {...screen} summary={summary("Acumulada", dist.name, shown, range)} />
          </Suspense>
        </section>
        <Readings
          stats={result?.stats}
          formulas={{ mean: tex.mean, variance: tex.variance, stdDev: stdDevFormula }}
          series={series}
          range={range}
          animate={!dragging}
        />
      </main>
    </div>
  );
}
