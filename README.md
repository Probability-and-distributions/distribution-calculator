# Continuous Distributions Calculator

[![CI](https://github.com/Probability-and-distributions/distribution-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/Probability-and-distributions/distribution-calculator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A web calculator for four continuous probability distributions, built by four student teams for the Probability and Statistics course at Universidad Tecnológica de la Mixteca, group 702-B, term 2027-A.

You pick a distribution, type its parameters and get the PDF and CDF plots plus the mean, variance and standard deviation.

**Development lead:** Jesús Alfonso Morales Jaimes ([@JesusMj16](https://github.com/JesusMj16)). He designed the architecture and leads the integration committee. See [Team](#team) for everyone's role.

> **Guía del equipo en español:** si vas a trabajar en el código, lee [CONTRIBUTING.md](CONTRIBUTING.md).

> **Status:** Phase 0, foundations. The repository, CI and shared core are being set up. The calculator does not run yet.

<!-- TODO: replace with docs/assets/demo.gif when the calculator works -->
**Demo:** pending. There is no live deployment. The calculator is meant to run locally for an in-class presentation.

## What it calculates

| Distribution | Parameters | Constraint |
|---|---|---|
| Uniform | a, b | a < b |
| Normal | μ, σ | σ > 0 |
| Exponential | λ | λ > 0, rate |
| Gamma | α, θ | α integer ≥ 1, θ > 0, scale |

For each one you get the PDF and CDF over a range that fits the parameters, plus mean, variance and standard deviation. Invalid parameters get an error message in Spanish, both in the form and in the API.

## Quick start

Requires [Node.js 26 LTS](https://nodejs.org/) and pnpm 12.26.0. Install pnpm with `npm install --global pnpm@12.26.0`.

```bash
git clone https://github.com/Probability-and-distributions/distribution-calculator.git
cd distribution-calculator
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` starts the API on port 3000 and the Vite dev server, which proxies `/api` to it. Open the URL that Vite prints. Run the tests with `pnpm test`.

## Stack

Every choice is recorded as an Architecture Decision Record in [`docs/adr`](docs/adr/README.md).

| Layer | Choice | Why |
|---|---|---|
| Style | Modular monolith in a pnpm monorepo | One command runs everything, and each team owns one folder. [ADR 0001](docs/adr/0001-monolito-modular.md) |
| Language | TypeScript 7 on Node 26 | The whole group knows it, so anyone can review anyone's pull request. [ADR 0002](docs/adr/0002-typescript-hono.md) |
| API | Hono 4 with Zod OpenAPI | The same Zod schemas validate requests and generate `/docs`. [ADR 0002](docs/adr/0002-typescript-hono.md) |
| Contract | Generated from Zod schemas | The contract cannot drift from the code because it comes from the code. [ADR 0003](docs/adr/0003-contrato-desde-zod.md) |
| Gateway | None | One process serves the API and the built frontend. [ADR 0004](docs/adr/0004-sin-gateway.md) |
| Frontend | React 19, Vite 8, React Hook Form, Recharts, TanStack Query | The form reuses the API's parameter schemas and messages. [ADR 0005](docs/adr/0005-front-react.md) |
| Quality | Biome, Lefthook, Vitest, fast-check | One tool for lint and format, and hooks that check only the staged files. [ADR 0008](docs/adr/0008-herramientas-de-calidad.md) |

## Architecture

```mermaid
flowchart LR
  web["apps/web<br/>React form and charts"]
  api["apps/api<br/>Hono routes, /docs"]
  dist["packages/distributions<br/>one folder per team"]
  core["packages/core<br/>sampling, stats, errors, schemas"]

  web -- "HTTP GET / POST /api/v1" --> api
  web -. "types and parameter schemas" .-> dist
  api --> dist
  api --> core
  dist --> core
```

Dependencies point inward. The math in `distributions` does not know that HTTP exists, so it is tested without starting a server.

```text
packages/core            shared by all four distributions      integration committee
packages/distributions   uniform/ normal/ exponential/ gamma/  one team per folder
apps/api                 HTTP routes, /docs, contract tests    integration committee
apps/web                 form, charts and stats                integration committee
```

Full design and request flow: [docs/arquitectura.md](docs/arquitectura.md). API reference: [docs/api.md](docs/api.md). Both are in Spanish.

## How correctness is checked

- **Reference values from SciPy.** Each distribution is compared against SciPy 1.18.1 with a tolerance of 1e-9. Rounding to 4 decimals happens only on screen.
- **Property-based tests.** Every distribution runs the same fast-check suite: the PDF is never negative, the CDF stays in [0, 1] and never decreases, and the PDF integrates to the CDF difference.
- **Rate versus scale.** The most likely bug is confusing the rate λ with a scale. Dedicated tests catch it, and Gamma with α = 1 must equal the exponential.
- **Contract tests.** Every endpoint is tested in process for each distribution, including the 1000-point limit and the 500 ms response target.
- **CI on every pull request.** Lint, type check, tests and frontend build must pass. `main` is protected and needs the folder owner's approval.

## Team

The original idea of one service per team came from the class. This design keeps one folder per team inside a single application.

| Role | People |
|---|---|
| Development lead | Jesús Alfonso Morales Jaimes ([@JesusMj16](https://github.com/JesusMj16)). Wrote the architecture document and ADRs, coordinates the integration committee and reviews pull requests. |
| Integration committee | One representative per team. Owns `core`, `api`, `web`, CI and docs. *Pending: names.* |
| Uniform team | *Pending: names and GitHub users.* |
| Normal team | *Pending: names and GitHub users.* |
| Exponential team | *Pending: names and GitHub users.* |
| Gamma team | *Pending: names and GitHub users.* |

Commit history per person: [contributors graph](https://github.com/Probability-and-distributions/distribution-calculator/graphs/contributors).

## Contributing

The team guide is in Spanish: [CONTRIBUTING.md](CONTRIBUTING.md). It covers setup on Windows, folder ownership, branch and commit conventions and how pull requests are reviewed.

## License

[MIT](LICENSE)
