import type { DistributionId } from "@calc/core";

// La forma real de cada curva, dibujada a mano. Informa, no decora.
const paths: Record<DistributionId, string> = {
  uniform: "M2 20H9V6H23V20H30",
  normal: "M2 20C9 20 11 4 16 4S23 20 30 20",
  exponential: "M5 20V4C9 13 15 19 30 20",
  gamma: "M2 20C5 20 6 4 10 4S17 17 30 20",
};

export function Silhouette({ id }: { id: DistributionId }) {
  return (
    <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true">
      <path
        d={paths[id]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
