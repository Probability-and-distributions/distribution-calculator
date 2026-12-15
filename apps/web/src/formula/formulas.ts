import type { DistributionId } from "@calc/core";

type Formulas = { pdf: string; mean: string; variance: string };

// Copiadas de docs/distribuciones.md. Si cambian allá, cambian aquí.
export const formulas: Record<DistributionId, Formulas> = {
  uniform: {
    pdf: String.raw`f(x) = \dfrac{1}{b-a}, \quad a \le x \le b`,
    mean: String.raw`\dfrac{a+b}{2}`,
    variance: String.raw`\dfrac{(b-a)^2}{12}`,
  },
  normal: {
    pdf: String.raw`f(x) = \dfrac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}}`,
    mean: String.raw`\mu`,
    variance: String.raw`\sigma^2`,
  },
  exponential: {
    pdf: String.raw`f(x) = \lambda e^{-\lambda x}, \quad x \ge 0`,
    mean: String.raw`\dfrac{1}{\lambda}`,
    variance: String.raw`\dfrac{1}{\lambda^2}`,
  },
  gamma: {
    pdf: String.raw`f(x) = \dfrac{x^{\alpha-1}e^{-x/\theta}}{\Gamma(\alpha)\,\theta^{\alpha}}, \quad x \ge 0`,
    mean: String.raw`\alpha\theta`,
    variance: String.raw`\alpha\theta^2`,
  },
};

export const cdfFormula = String.raw`F(x) = P(X \le x)`;
export const stdDevFormula = String.raw`\sqrt{\operatorname{Var}(X)}`;
export const intervalFormula = String.raw`F(x_2) - F(x_1)`;
