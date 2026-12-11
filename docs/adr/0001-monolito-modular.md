# ADR 0001. Monolito modular

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

El profesor pidió un programa con ciertas características. El grupo lo dividió por distribución: uniforme, normal, exponencial y Gamma. Cada una quedó a cargo de un equipo de cinco personas, así que son veinte personas escribiendo en paralelo sobre el mismo programa.

La primera idea del grupo fue un microservicio por equipo, con el lenguaje que cada equipo escogiera y un gateway Nginx que los uniera bajo un dominio. Esa idea salió del grupo y el curso no la pide.

## Opciones

La tabla cuenta lo que cada opción obliga a levantar y mantener del lado del servidor.

| Opción | Procesos en el servidor | Lenguajes | Resultado |
| --- | --- | --- | --- |
| A. Microservicios por equipo | 5, cuatro servicios y el gateway | Hasta cuatro, uno por equipo | Descartada. Cada equipo armaría y mantendría su propio servicio y las fórmulas quedarían repartidas. |
| B. Monolito modular en TypeScript | 1 | 1 | Elegida. Un solo comando levanta todo y la infraestructura se escribe una sola vez. |
| C. Monolito modular en Python | 1 | 2, Python en el servidor y TypeScript en el front | Descartada. El grupo y el front ya usan TypeScript. |
| D. Servicios por equipo sobre un núcleo compartido | 5, cuatro servicios y el gateway | 1 | Descartada por ahora. Trae de vuelta el gateway y un servicio por equipo. Queda como salida si hacen falta servicios separados. |

Martin Fowler observa que la mayoría de los sistemas de microservicios que funcionaron empezaron como un monolito, y que los que nacen como microservicios suelen tener problemas serios. Los microservicios suman trabajo de despliegue, monitoreo y manejo de fallas, y ese costo solo compensa cuando el sistema es complejo. Este programa tiene cuatro distribuciones con la misma forma. Ver [Monolith First](https://martinfowler.com/bliki/MonolithFirst.html) y [Microservice Premium](https://martinfowler.com/bliki/MicroservicePremium.html).

## Decisión

Usaremos un monolito modular en TypeScript, la opción B.

## Consecuencias

**Buenas.** Un solo comando levanta todo y la infraestructura se escribe una sola vez.

**Malas.** Un bucle infinito en una distribución detendría la API completa. Para detectarlo, las pruebas de propiedades corren en CI.

**Neutras.** Si hacen falta servicios separados, se pasa a la opción D sin tocar la matemática.

## Relacionadas

- [ADR 0002](0002-typescript-hono.md) elige las herramientas del monolito.
- [ADR 0004](0004-sin-gateway.md) quita el gateway.
