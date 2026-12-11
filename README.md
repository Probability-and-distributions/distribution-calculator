# Continuous Distributions Calculator

License: [MIT](LICENSE)

[Architecture](docs/arquitectura.md) · [Decision records](docs/adr/README.md) · [Team guide (Spanish)](CONTRIBUTING.md)

Four teams of five students built this calculator for the Probability and Statistics course at Universidad Tecnológica de la Mixteca. Each team wrote one distribution (uniform, normal, exponential or gamma), and every distribution is compared with SciPy reference values.

Choose a distribution, enter its parameters, and the calculator draws its density and cumulative distribution function next to the mean, variance and standard deviation. The plots redraw whenever you change a parameter, so you can see how each one shapes the curve.

## Distributions

Each row lists the parameters, the density, the mean and the variance.

```math
\begin{array}{|l|l|c|c|c|}
\hline
\text{Distribution} & \text{Parameters} & \text{Density} & \text{Mean} & \text{Variance} \\
\hline
\text{Uniform} & a<b & \dfrac{1}{b-a},\ a\le x\le b & \dfrac{a+b}{2} & \dfrac{(b-a)^2}{12} \\[10pt]
\text{Normal} & \mu,\ \sigma>0 & \dfrac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}} & \mu & \sigma^2 \\[10pt]
\text{Exponential} & \lambda>0\ \text{(rate)} & \lambda e^{-\lambda x},\ x\ge 0 & \dfrac{1}{\lambda} & \dfrac{1}{\lambda^2} \\[10pt]
\text{Gamma} & \alpha\in\{1,2,\dots\},\ \theta>0\ \text{(scale)} & \dfrac{x^{\alpha-1}e^{-x/\theta}}{\Gamma(\alpha)\,\theta^{\alpha}},\ x\ge 0 & \alpha\theta & \alpha\theta^2 \\
\hline
\end{array}
```

### Interval probabilities

The calculator answers questions such as P(X > 5) or P(40 < X < 70) from the cumulative distribution function F of each distribution.

```math
P(x_1 < X < x_2) = F(x_2) - F(x_1)
```

Leave a bound empty for a one-sided interval: P(X > x₁) = 1 − F(x₁) and P(X < x₂) = F(x₂).

### Parameter conventions

Exponential uses the rate λ, the inverse of the mean: a mean wait of 0.5 s means λ = 2. Gamma uses the scale θ, the inverse of the exponential rate: with α = 1 and θ = 2 it is the exponential with λ = 0.5. Gamma accepts only whole-number α, which keeps its cumulative distribution function exact. The full formulas are in [docs/distribuciones.md](docs/distribuciones.md) (Spanish).

Invalid parameters return an error message in Spanish, in the form and in the API.

## Quick start

Requires [Node.js 26 LTS](https://nodejs.org/) and pnpm 12.26.0.

Install pnpm with:

```bash
npm install --global pnpm@12.26.0
```

Clone the repository and run these commands:

```bash
git clone https://github.com/Probability-and-distributions/distribution-calculator.git
cd distribution-calculator
pnpm install --frozen-lockfile   # install dependencies
pnpm dev                         # start the API and the web app
pnpm test                        # run the tests
```

`pnpm dev` starts the API and the Vite dev server. Open the URL that Vite prints.

## Tech stack

Every choice is recorded as an Architecture Decision Record in [docs/adr](docs/adr/README.md).

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript on Node | The whole group knows it, so anyone can review anyone's pull request. [Decision record 0002](docs/adr/0002-typescript-hono.md) |
| API | Hono with Zod OpenAPI | The same Zod schemas validate requests and generate `/docs`. [Decision record 0002](docs/adr/0002-typescript-hono.md) |
| Frontend | React, Vite, React Hook Form, Recharts, TanStack Query | The form reuses the API's parameter schemas and messages. [Decision record 0005](docs/adr/0005-front-react.md) |
| Quality | Biome, Lefthook, Vitest, fast-check | One tool for lint and format, and hooks that check only the staged files. [Decision record 0008](docs/adr/0008-herramientas-de-calidad.md) |

## Architecture

The repository holds two applications and two libraries. The applications run the calculator. The libraries hold the math and the code that all four distributions share.

```mermaid
flowchart TB
  user(["User in a browser"])

  subgraph apps ["apps: deployable"]
    web["<b>web</b><br/>React form and charts"]
    api["<b>api</b><br/>Hono routes and OpenAPI docs"]
  end

  subgraph packages ["packages: libraries"]
    dist["<b>distributions</b><br/>uniform, normal, exponential, gamma"]
    core["<b>core</b><br/>point grid, statistics, errors, shared schemas"]
  end

  user --> web
  web -- "HTTP /api/v1" --> api
  api -- "calculates with" --> dist
  api -- "uses" --> core
  dist -- "uses" --> core
  web -. "types and parameter schemas" .-> dist
```

Read the diagram from top to bottom. An arrow points from the code that needs something to the code that provides it. The dashed arrow is a code import of shared types and parameter schemas, not a network call.

| Folder | What it contains |
| --- | --- |
| `apps/web` | The form where you choose a distribution and enter its parameters, plus the charts and statistics. |
| `apps/api` | The HTTP routes, the generated API documentation at `/docs` and the contract tests. |
| `packages/distributions` | The math and the parameter schema of each distribution, with one folder per distribution: `uniform`, `normal`, `exponential` and `gamma`. |
| `packages/core` | The code that all four distributions share: the grid of points where a density is evaluated, statistics, errors and the request and response schemas. |

Full design, API contract and request flow: [docs/arquitectura.md](docs/arquitectura.md) and [docs/api.md](docs/api.md), both in Spanish.

## Testing and validation

Every distribution is compared with SciPy 1.18.1 to within 1e-9 and checked against mathematical properties with fast-check. The API contract and the parameter conventions have their own tests. Run all of it with `pnpm test`. The checks are described in [docs/arquitectura.md](docs/arquitectura.md) (Spanish).

## Team

Jesús Alfonso Morales Jaimes ([@JesusMj16](https://github.com/JesusMj16)) compiles this list.

| Role | People |
| --- | --- |
| Integration committee | One representative per team. Owns `core`, `api`, `web`, continuous integration and documentation. *Pending: names.* |
| Uniform team | *Pending: names and GitHub users.* |
| Normal team | *Pending: names and GitHub users.* |
| Exponential team | *Pending: names and GitHub users.* |
| Gamma team | *Pending: names and GitHub users.* |

## Contributing

The team guide is in Spanish: [CONTRIBUTING.md](CONTRIBUTING.md). It covers setup on Windows, folder ownership, branch and commit conventions and how pull requests are reviewed.

## License

[MIT](LICENSE)