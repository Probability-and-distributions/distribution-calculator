import { distributions } from "@calc/distributions";
import { useState } from "react";
import { ApiError, fieldErrors, useDistributions, useEvaluate } from "./api.ts";
import { formatNumber, intervalLabel } from "./format.ts";
import { IntervalFields } from "./params/IntervalFields.tsx";
import { ParamsPanel } from "./params/ParamsPanel.tsx";
import { hasPercentile, PercentileField } from "./params/PercentileField.tsx";
import { Rail } from "./rail/Rail.tsx";
import { Readings } from "./readings/Readings.tsx";
import { useDistributionId } from "./route.ts";
import { CdfScreen } from "./screens/CdfScreen.tsx";
import { PdfScreen } from "./screens/PdfScreen.tsx";
import { summary } from "./screens/summary.ts";
import { type Status, StatusLed } from "./status/StatusLed.tsx";
import "./instrument.css";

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
  const [, setDragging] = useState(false);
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
  const range = result?.range ?? { from: 0, to: 1 };
  const titles = (info?.parameters as { properties?: Record<string, { title?: string }> })
    ?.properties;
  const shown = Object.entries(result?.params ?? {}).map(([name, value]): [string, number] => [
    titles?.[name]?.title ?? name,
    Number(value),
  ]);
  const screen = {
    data: result?.series ?? [],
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
    <div className="page">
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
            {info && (
              <ParamsPanel
                key={id}
                info={info}
                serverErrors={serverErrors}
                onValid={(params, dragging) => {
                  setDragging(dragging);
                  setParams(params);
                }}
              />
            )}
            <IntervalFields onChange={changeInterval} />
            {hasPercentile(id) && <PercentileField key={id} onChange={setPercentile} />}
          </div>
          <div className="screens">
            {screenError && (
              <div className="screen-error" role="alert">
                <p>{screenError}</p>
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    infos.refetch();
                    evaluation.refetch();
                  }}
                >
                  Reintentar
                </button>
              </div>
            )}
            <PdfScreen {...screen} summary={summary("Densidad", dist.name, shown, range)} />
            <CdfScreen {...screen} summary={summary("Acumulada", dist.name, shown, range)} />
            <Readings stats={result?.stats} result={probabilityLine} />
          </div>
        </div>
      </main>
    </div>
  );
}
