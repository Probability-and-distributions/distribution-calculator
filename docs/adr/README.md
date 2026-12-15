# Decisiones de arquitectura

Este directorio guarda los registros de decisiones de arquitectura, conocidos como ADR por sus siglas en inglés. Cada registro describe una decisión importante del proyecto, el contexto en que se tomó, las alternativas que se consideraron y sus consecuencias. El formato parte del propuesto por Michael Nygard, con estado, contexto, decisión y consecuencias, y suma una tabla de opciones, como hace MADR. Cómo funciona el sistema está en [arquitectura](../arquitectura.md) y cómo se trabaja está en [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Para qué sirven

El código muestra qué se hizo, pero no por qué. Un registro conserva el motivo de una decisión para quien llegue después, sea una persona nueva en el equipo o quien revise el proyecto meses más tarde. Evita repetir discusiones ya resueltas y permite revisar una decisión cuando cambian las condiciones que la motivaron.

## Qué decisiones se registran

Se registra una decisión cuando cumple alguna de estas condiciones:

- Cambia la estructura del sistema o una interfaz.
- Agrega o quita una dependencia importante.
- Fija una forma de trabajar que todo el equipo debe seguir.
- Sería costosa de revertir, o es probable que alguien pregunte por qué se tomó.

Un cambio que el propio pull request ya explica no necesita registro.

## Cómo se mantienen

- Cada registro trata una sola decisión y ocupa una o dos páginas.
- Los números no se reutilizan.
- Un registro nuevo se escribe con el estado Propuesta y se revisa en un pull request, con las dos aprobaciones que pide la guía de contribución. Al integrarlo pasa a Aceptada y se anota la fecha de ese día.
- Un registro aceptado no se edita. Si la decisión cambia, se escribe uno nuevo y el anterior pasa a Reemplazada por el número del nuevo, con enlace entre los dos.
- Para escribir uno se parte de [0000-plantilla.md](0000-plantilla.md) y se usa el siguiente número.

## Registros

| Registro | Decisión | Estado | Aceptada |
| --- | --- | --- | --- |
| [0001](0001-monolito-modular.md) | Monolito modular | Propuesta | Pendiente |
| [0002](0002-typescript-hono.md) | TypeScript con Hono | Propuesta | Pendiente |
| [0003](0003-contrato-desde-zod.md) | Contrato generado desde Zod | Aceptada | 14 de diciembre de 2026 |
| [0004](0004-sin-gateway.md) | Sin gateway | Propuesta | Pendiente |
| [0005](0005-front-react.md) | Front con React | Propuesta | Pendiente |
| [0006](0006-idioma-del-codigo.md) | Idioma del código | Propuesta | Pendiente |
| [0007](0007-gamma-alpha-entero.md) | Gamma con alpha entero | Propuesta | Pendiente |
| [0008](0008-herramientas-de-calidad.md) | Herramientas de calidad | Propuesta | Pendiente |
| [0009](0009-ramas-y-revision.md) | Ramas y revisión | Propuesta | Pendiente |
| [0010](0010-tasa-y-escala.md) | Tasa para la exponencial y escala para Gamma | Propuesta | Pendiente |
| [0011](0011-percentil-de-cada-distribucion.md) | Percentil de la normal y la exponencial | Aceptada | 14 de diciembre de 2026 |
| [0012](0012-movimiento-con-gsap.md) | Movimiento del front con GSAP | Propuesta | Pendiente |
| [0013](0013-fuente-desde-fontshare.md) | Fuente Switzer desde la API de Fontshare | Propuesta | Pendiente |
| [0014](0014-formulas-con-katex.md) | Fórmulas en LaTeX con KaTeX | Propuesta | Pendiente |

Referencias: [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), [MADR](https://adr.github.io/madr/) y [Architecture Decision Record, de Martin Fowler](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html).
