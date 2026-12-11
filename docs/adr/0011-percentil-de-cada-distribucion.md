# ADR 0011. Percentil de cada distribución

- **Estado:** Propuesta
- **Propuesta:** 10 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

En clase se resolvieron problemas de percentil con la distribución exponencial y con la normal. Un ejemplo es el tiempo de espera máximo en el 90% de los casos, cuando el promedio entre peticiones es de 0.5 segundos. En la normal, el profesor pidió el cálculo del percentil a un integrante del equipo. En la uniforme y en Gamma no se resolvió ningún problema de este tipo.

El percentil p es el valor x que cumple P(X ≤ x) = p. Es la inversa de la función de distribución acumulada y se conoce como cuantil. La calculadora hoy no lo ofrece, y `docs/distribuciones.md` lo deja fuera por ahora.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Percentil en las cuatro distribuciones, con un método `quantile` en la interfaz | Elegida | El contrato es el mismo para las cuatro. La uniforme y la exponencial tienen fórmula directa. La normal usa la inversa de la función de error, erf, y Gamma se invierte por bisección. |
| Percentil solo en la normal y la exponencial, donde se resolvió en clase | Descartada | El equipo Gamma se ahorra la inversión, pero cada distribución tendría que declarar si ofrece el percentil y el campo del contrato fallaría en dos de las cuatro. |
| No ofrecer percentil | Descartada | El profesor lo pidió para la normal y en clase se resolvió con la exponencial. |

### Qué dicen los datos

| Distribución | Cómo se calcula | Error máximo contra SciPy |
| --- | --- | --- |
| Uniforme | a + p (b - a) | 0 |
| Exponencial | -ln(1 - p) / λ | 1.9e-16 |
| Normal | μ + σ √2 · erfinv(2p - 1), con `@stdlib/math-base-special-erfinv` 0.3.1 | 1.1e-12 |
| Gamma | Bisección sobre la función acumulada exacta, con tolerancia 1e-12 | 2.0e-11, con hasta 44 evaluaciones de la función acumulada |

Cada fila se comparó con SciPy 1.18.1 en 1003 valores de p, de 0.000001 a 0.999999. La uniforme se midió entre 2 y 5, la exponencial con λ 2, la normal con μ 0 y σ 1, y Gamma con alpha 1, 3, 10, 50 y 100 y escala 0.5. El error es relativo cuando el valor pasa de 1 y absoluto cuando no. La bisección parte un intervalo por la mitad hasta que se cierra sobre el valor buscado. Medición propia con Node 22, una sola corrida. El proyecto fija Node 26.

El ejemplo de clase, una exponencial con media de 0.5 segundos, da 1.1513 segundos en el percentil 90. Sirve como valor de referencia para las pruebas.

El costo no es parejo. En la uniforme es una línea. En Gamma es la única inversión que hay que escribir por bisección, y ningún problema de clase la ha pedido.

## Decisión

La interfaz `Distribution` tendrá el método `quantile(p)`, con p entre 0 y 1 sin incluir los extremos. La petición de evaluar aceptará el campo opcional `percentile`, un número entre 0 y 100 sin incluir los extremos, que es como se pide en clase. La API lo divide entre 100 antes de llamar a `quantile`. La respuesta traerá el campo `percentileValue` solo si la petición trae `percentile`. Un valor fuera de rango responde 400 con `INVALID_REQUEST`.

La batería `conformance` comprueba que la función acumulada evaluada en el cuantil devuelva p y que el cuantil no decrezca al crecer p. Los nombres de los campos se aprueban con el resto del contrato en clase.

## Consecuencias

**Buenas.** Las cuatro distribuciones responden igual y el front necesita un solo campo. Los problemas de percentil resueltos en clase se pueden comprobar en la calculadora.

**Malas.** El equipo Gamma escribe una inversión que ningún problema de clase ha pedido. El equipo Normal depende de un paquete más, `@stdlib/math-base-special-erfinv`, que debe instalarse junto al de erf antes de que el equipo empiece. El contrato crece un campo y se suma a los tres cambios que se votan en clase.

**Neutras.** Al aceptar este registro se quita de `docs/distribuciones.md` la frase que deja fuera los percentiles. La probabilidad condicional sigue fuera de la calculadora. Si el profesor la pide, se registra aparte.

## Relacionadas

- [ADR 0003](0003-contrato-desde-zod.md) define el contrato que este registro amplía con un campo.
- [ADR 0007](0007-gamma-alpha-entero.md) fija alpha entero, lo que hace exacta la función acumulada que Gamma invierte.
- [docs/distribuciones.md](../distribuciones.md) describe las fórmulas de cada distribución.