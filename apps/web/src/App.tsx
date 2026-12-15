import { distributions } from "@calc/distributions";
import { useState } from "react";
import { type EvaluateBody, fieldErrors, useDistributions, useEvaluate } from "./api.ts";
import { ParamsPanel } from "./params/ParamsPanel.tsx";
import { Rail } from "./rail/Rail.tsx";
import { useDistributionId } from "./route.ts";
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
        </div>
      </main>
    </div>
  );
}
