import { type DistributionId, distributionIdSchema } from "@calc/core";
import { useCallback, useEffect, useSyncExternalStore } from "react";

const fallback: DistributionId = "normal";

const subscribe = (notify: () => void) => {
  addEventListener("popstate", notify);
  return () => removeEventListener("popstate", notify);
};
const getPath = () => location.pathname;

/** La distribución activa sale de la URL, como /normal. Sin router: son cuatro rutas planas. */
export function useDistributionId(): [DistributionId, (id: DistributionId) => void] {
  const path = useSyncExternalStore(subscribe, getPath);
  const parsed = distributionIdSchema.safeParse(path.slice(1));
  const id = parsed.success ? parsed.data : fallback;

  useEffect(() => {
    if (!parsed.success) history.replaceState(null, "", `/${fallback}`);
  }, [parsed.success]);

  const select = useCallback((next: DistributionId) => {
    history.pushState(null, "", `/${next}`);
    dispatchEvent(new PopStateEvent("popstate"));
  }, []);

  return [id, select];
}
