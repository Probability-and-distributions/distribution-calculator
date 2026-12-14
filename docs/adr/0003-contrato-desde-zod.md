# ADR 0003. Contrato generado desde Zod

- **Estado:** Aceptada
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** 14 de diciembre de 2026
- **Revisión:** dos aprobaciones en el pull request

## Contexto

La primera idea del grupo usaba un OpenAPI escrito a mano. El contrato y el código pueden divergir si nadie corre las pruebas de contrato.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| OpenAPI a mano con pruebas | Descartada | El contrato y el código pueden divergir si nadie corre las pruebas de contrato. |
| Esquemas Zod que generan el OpenAPI | Elegida | El contrato sale del código y la validación usa los mismos esquemas, así que no pueden divergir. |

### Qué dicen los datos

| Opción | Lugares donde se escribe cada campo |
| --- | --- |
| OpenAPI a mano con pruebas | 3: el OpenAPI, la validación y el tipo de TypeScript |
| Esquemas Zod que generan el OpenAPI | 1: el esquema Zod, de donde salen la validación, el tipo y el OpenAPI |

Es un conteo de cómo funciona cada opción y no una medición. Con tres copias de un campo, un cambio que se olvida en una de ellas deja al contrato y al código en desacuerdo. Con una sola, esa diferencia no puede aparecer. Instalé @asteasolutions/zod-to-openapi, la biblioteca que usa @hono/zod-openapi, y confirmé que depende de Zod y de openapi3-ts.

## Decisión

El contrato lo forman los esquemas Zod de `packages/core`, que describen la petición, la respuesta y el error, y el esquema de parámetros de cada distribución, que vive en su carpeta de `packages/distributions`. El OpenAPI se sirve en `/openapi.json` y `/docs` lo dibuja. El front usa el cliente tipado de Hono.

El 14 de diciembre de 2026 el grupo aprobó este contrato en una votación por WhatsApp. Se aprobaron tres puntos: el id de la distribución va en la ruta, la API responde sin redondear y `parameters` se describe como JSON Schema generado desde Zod. Cada punto ganó 5 votos a 0.

## Consecuencias

**Buenas.** Si alguien cambia un campo, el front deja de compilar antes del merge.

**Malas.** El contrato queda atado a Hono y a Zod. Cambiar de biblioteca obligaría a reescribirlo.

**Neutras.** El comité revisa el contrato en el pull request y no en un documento aparte. La referencia legible está en docs/api.md.

## Relacionadas

- [ADR 0002](0002-typescript-hono.md) elige Hono y Zod.
