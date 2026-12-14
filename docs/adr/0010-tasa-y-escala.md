# ADR 0010. Tasa para la exponencial y escala para Gamma

- **Estado:** Propuesta
- **Propuesta:** 10 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

La exponencial se escribe con la tasa lambda y Gamma con la escala theta, que cumple theta igual a 1 entre lambda. Dos equipos pueden confundir una con otra, y la guía de contribución llama a esto el error más probable. La convención hoy vive solo en `docs/distribuciones.md`, sin su razón. La Gamma del formulario de la clase usa escala. Su densidad es x^(alpha-1) e^(-x/theta) dividido entre (alpha-1)! theta^alpha. Con alpha entero, (alpha-1)! es Gamma de alpha. La exponencial del formulario usa tasa.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Tasa lambda en la exponencial y escala theta en Gamma | Elegida | Es la convención que ya usan los documentos del equipo, así que no obliga a reescribirlos. La exponencial del formulario de la clase usa tasa y la Gamma usa escala. |
| Tasa en las dos | Descartada | SciPy describe Gamma con escala. Cada valor de referencia de Gamma habría que convertirlo, además del de la exponencial. |
| Escala en las dos, como hace SciPy | Descartada | Los valores de SciPy se copian sin convertir, pero la exponencial se presenta con lambda y habría que pensar en 1 entre lambda. |

### Qué dicen los datos

| Opción | Conversiones al comparar con SciPy |
| --- | --- |
| Tasa lambda en la exponencial y escala theta en Gamma | 1, solo la exponencial usa scale igual a 1 entre lambda |
| Tasa en las dos | 2, la exponencial y Gamma |
| Escala en las dos | 0 |

SciPy describe las dos distribuciones con escala. Se comprobó que Gamma con alpha 1 y escala 0.5 coincide con la exponencial de tasa 2: la diferencia máxima en 200 puntos fue de 1.1e-16. Esa igualdad es la prueba que protege la convención. Medido el 10 de diciembre de 2026 con SciPy 1.18.1.

## Decisión

Usaremos la tasa lambda en la exponencial y la escala theta en Gamma, con theta igual a 1 entre lambda.

## Consecuencias

**Buenas.** Se mantiene la convención que ya usan los documentos del equipo. La Gamma del formulario de la clase usa escala y la exponencial usa tasa.

**Malas.** Quien pase de una distribución a la otra debe convertir el parámetro. El error de cálculo más probable viene de aquí.

**Neutras.** Gamma con alpha 1 y escala theta es la exponencial con tasa 1 entre theta. Ese es el caso para comprobar que las dos convenciones coinciden.

## Relacionadas

- [ADR 0007](0007-gamma-alpha-entero.md) fija alpha entero.
- docs/distribuciones.md describe los parámetros de cada distribución.
