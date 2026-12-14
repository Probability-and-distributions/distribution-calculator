import type { Distribution, DistributionId } from "@calc/core";
import { exponential } from "./exponential/exponential.ts";
import { gamma } from "./gamma/gamma.ts";
import { normal } from "./normal/normal.ts";
import { uniform } from "./uniform/uniform.ts";

export type { ExponentialParams } from "./exponential/exponential.ts";
export type { GammaParams } from "./gamma/gamma.ts";
export type { NormalParams } from "./normal/normal.ts";
export type { UniformParams } from "./uniform/uniform.ts";
export { exponential, gamma, normal, uniform };

export const distributions = { uniform, normal, exponential, gamma } satisfies Record<
  DistributionId,
  Distribution
>;
