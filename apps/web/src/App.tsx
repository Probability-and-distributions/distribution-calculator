import { distributions } from "@calc/distributions";
import { useState } from "react";
import { type EvaluateBody, fieldErrors, useDistributions, useEvaluate } from "./api.ts";
import { ParamsPanel } from "./params/ParamsPanel.tsx";
import { Rail } from "./rail/Rail.tsx";
import { useDistributionId } from "./route.ts";
import { CdfScreen } from "./screens/CdfScreen.tsx";
import { PdfScreen } from "./screens/PdfScreen.tsx";
import { summary } from "./screens/summary.ts";
import "./instrument.css";

export function App() {
  const [id, select] = useDistributionId();
  const dist = distributions[id];
  const infos = useDistributions();
  const info = infos.data?.find((d) => d.id === id);
  const [body, setBody] = useState<EvaluateBody | null>(null);
  const [, setDragging] = useState(false);
  const evaluation = useEvaluate(id, body);
  const error = evaluation.error;
  const serverErrors = error?.status === 400 ? fieldErrors(error.details) : {};
  const result = evaluation.data;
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
  };

  return (
    <div className="page">
      <Rail
        current={id}
        onSelect={(next) => {
          setBody(null);
          select(next);
        }}
      />
      <main className="instrument">
        <header className="instrument-head">
          <div>
            <h1 className="instrument-title">{dist.name}</h1>
            <p className="instrument-support num">{info?.support ?? dist.support}</p>
          </div>
        </header>
        <div className="instrument-grid">
          {info && (
            <ParamsPanel
              key={id}
              info={info}
              serverErrors={serverErrors}
              onValid={(params, dragging) => {
                setDragging(dragging);
                setBody({ params });
              }}
            />
          )}
          <div className="screens">
            <PdfScreen {...screen} summary={summary("Densidad", dist.name, shown, range)} />
            <CdfScreen {...screen} summary={summary("Acumulada", dist.name, shown, range)} />
          </div>
        </div>
      </main>
    </div>
  );
}
