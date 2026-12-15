import { distributions } from "@calc/distributions";
import { Rail } from "./rail/Rail.tsx";
import { useDistributionId } from "./route.ts";
import "./instrument.css";

export function App() {
  const [id, select] = useDistributionId();
  const dist = distributions[id];
  return (
    <div className="page">
      <Rail current={id} onSelect={select} />
      <main className="instrument">
        <header className="instrument-head">
          <div>
            <h1 className="instrument-title">{dist.name}</h1>
            <p className="instrument-support num">{dist.support}</p>
          </div>
        </header>
      </main>
    </div>
  );
}
