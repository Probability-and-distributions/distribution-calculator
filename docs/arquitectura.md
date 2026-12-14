# Arquitectura

Resumen técnico de cómo está construida la calculadora. El análisis completo de opciones, la matriz de decisión y los riesgos están en el documento de arquitectura del 8 de diciembre de 2026. Las decisiones que salieron de ese análisis están en [docs/adr](adr/README.md).

## Componentes

Un solo proceso de Node sirve la API y, en la demo, también el front compilado. Adentro hay cuatro piezas con dueño claro, y las dependencias apuntan hacia el núcleo.

```mermaid
flowchart LR
  web["apps/web<br/>Comité"]
  api["apps/api<br/>Comité"]
  dist["packages/distributions<br/>Un equipo por carpeta"]
  core["packages/core<br/>Comité"]

  web -- "HTTP GET y POST /api/v1" --> api
  web -. "tipos y esquemas de parámetros" .-> dist
  api --> dist
  api --> core
  dist --> core
```

- **core.** Define qué es una distribución para el sistema y hace lo que es igual en las cuatro: malla de puntos, serie, estadísticas y formato de error. Así una regla común cambia en un solo lugar.
- **distributions.** Una carpeta por distribución con sus parámetros, su esquema de parámetros y sus fórmulas. No conoce HTTP ni React, así que se prueba sin levantar nada.
- **api.** Traduce HTTP a llamadas al núcleo: rutas, validación, `/docs` y `/health`. Es la única pieza que conoce Hono.
- **web.** Formulario, gráficas y estadísticas. Importa los tipos de la API y los esquemas de parámetros, nunca las fórmulas.

Ninguna flecha sale de `distributions` hacia `api` o `web`. Por eso, si más adelante hiciera falta un servicio por equipo, cada distribución se podría envolver en su propio servidor sin reescribir fórmulas.

## Flujo de una consulta

```mermaid
sequenceDiagram
  participant W as web
  participant A as api
  participant D as distributions y core

  W->>A: GET /api/v1/distributions/gamma
  A-->>W: 200 con nombre, soporte y JSON Schema de parámetros
  W->>A: POST /api/v1/distributions/gamma/evaluate
  A->>A: Valida con el esquema Zod de Gamma
  A->>D: Calcula serie y estadísticas
  D-->>A: Resultado
  A-->>W: 200 con stats, range y series
  Note over W,A: Con parámetros inválidos, la API responde 400 y no llama a las fórmulas
```

El front valida con el mismo esquema antes de enviar. La API valida de todos modos, porque `/docs` también envía peticiones.

## Contrato de la API

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/health` | Responde si el proceso está vivo |
| GET | `/api/v1/distributions` | Lista la información de las cuatro |
| GET | `/api/v1/distributions/{id}` | Información de una distribución |
| POST | `/api/v1/distributions/{id}/evaluate` | Calcula la serie y las estadísticas |
| GET | `/openapi.json` | Contrato generado desde los esquemas |
| GET | `/docs` | Documentación navegable del contrato |

Los ids válidos son `uniform`, `normal`, `exponential` y `gamma`. La petición de evaluación acepta `params`, `points` entre 2 y 1000 con 200 por defecto, y un `range` opcional.

Todos los errores tienen la misma forma:

```json
{
  "error": {
    "code": "INVALID_PARAMS",
    "message": "Los parámetros no son válidos.",
    "details": [{ "field": "params.lambda", "message": "lambda debe ser mayor que 0" }]
  }
}
```

| HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `INVALID_REQUEST` | JSON mal formado, `points` fuera de rango o `range` inválido |
| 400 | `INVALID_PARAMS` | Un parámetro no cumple su restricción |
| 404 | `UNKNOWN_DISTRIBUTION` | El id no está entre los cuatro |
| 500 | `CALCULATION_ERROR` | Una fórmula devolvió NaN o infinito |
| 500 | `INTERNAL_ERROR` | Cualquier otra excepción |

La API envía números completos y el front redondea a 4 decimales al mostrar. El grupo aprobó el contrato el 14 de diciembre de 2026 en una votación por WhatsApp. El resultado está en el [ADR 0003](adr/0003-contrato-desde-zod.md).

## Estructura de carpetas

```text
distribution-calculator/
├── .github/                   CODEOWNERS, plantillas y CI
├── docs/                      arquitectura y ADR
├── packages/
│   ├── core/src/              interfaz, malla, errores, esquemas del contrato, conformance
│   └── distributions/src/
│       ├── index.ts           registro de las cuatro
│       ├── uniform/
│       ├── normal/
│       ├── exponential/
│       └── gamma/
└── apps/
    ├── api/src/               rutas, /docs, pruebas de contrato, arranque
    └── web/src/               formulario, gráficas y estadísticas
```

`core` y `distributions` son paquetes aparte. Así `distributions` no puede importar Hono ni React por accidente, porque no los tiene en su `package.json`.

Los dueños de cada carpeta están en [CONTRIBUTING.md](../CONTRIBUTING.md#5-mapa-de-carpetas-y-dueños).

## Pruebas

| Capa | Dueño | Qué prueba |
|---|---|---|
| Distribución | Su equipo | Valores de referencia de SciPy, rechazo de parámetros inválidos, tasa contra escala |
| Propiedades comunes | Comité las escribe, cada equipo las llama | PDF no negativa, CDF en [0, 1] y no decreciente, integral de la PDF igual a la diferencia de la CDF |
| Núcleo | Comité | Malla con el número de puntos pedido y error ante NaN |
| API | Comité | Respuestas de cada endpoint, límite de 1000 puntos, mensajes en español y respuesta en menos de 500 ms |
| Front | Comité | El formulario muestra el error del esquema y no envía la petición |

Las tolerancias son 1e-9 contra SciPy, 0.005 para la integral de la PDF y 0 para la monotonía de la CDF.

Para profundizar: [Hono Zod OpenAPI](https://hono.dev/examples/zod-openapi), [RPC de Hono](https://hono.dev/docs/guides/rpc), [workspaces de pnpm](https://pnpm.io/workspaces) y [estadística en SciPy](https://docs.scipy.org/doc/scipy/reference/stats.html).