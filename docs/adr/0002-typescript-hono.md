# ADR 0002. TypeScript con Hono

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

El grupo maneja TypeScript y el front también está en TypeScript. El ADR 0001 ya eligió un monolito en TypeScript.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| TypeScript con Hono | Elegida | Hono genera `/docs` desde los mismos esquemas que validan. |
| TypeScript con Express | Descartada | No genera el contrato. |
| Python con FastAPI | Descartada | El ADR 0001 ya descartó Python. |

### Qué dicen los datos

![Barras horizontales. Paquetes instalados: Hono 8, Express 72. Tamaño en disco: Hono 12.4 MB, Express 27.5 MB.](img/0002-hono-express.svg)

Medición propia con npm, 10 de diciembre de 2026, una sola corrida.

Cada conjunto se instaló en un directorio vacío. El de Hono lleva hono, @hono/zod-openapi, @hono/swagger-ui y zod. El de Express lleva express, zod, @asteasolutions/zod-to-openapi y swagger-ui-express. La prueba instaló Hono 5.0.1 y la decisión fija la versión 4, así que las cifras de la versión 4 pueden variar un poco. Hono por sí solo no tiene dependencias y Express tiene 28.

## Decisión

Usaremos TypeScript 7 con Node 26 LTS, Hono 4, @hono/zod-openapi 1 y Zod 4. Las versiones exactas están en `package.json`.

## Consecuencias

**Buenas.** Hono genera `/docs` desde los mismos esquemas que validan.

**Malas.** Hono 5.0 salió el 8 de diciembre de 2026 y nos quedamos en la versión 4, así que queda pendiente una actualización de versión mayor.

**Neutras.** Se fija la versión 4 hasta que pase un mes sin problemas reportados de la versión 5.

## Relacionadas

- [ADR 0001](0001-monolito-modular.md) eligió TypeScript.
- [ADR 0003](0003-contrato-desde-zod.md) usa Hono y Zod para el contrato.
