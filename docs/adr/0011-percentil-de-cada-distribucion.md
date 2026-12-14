# ADR 0011. Percentil de la normal y la exponencial

- **Estado:** Aceptada
- **Propuesta:** 10 de diciembre de 2026
- **Aceptada:** 14 de diciembre de 2026
- **Revisión:** dos aprobaciones en el pull request

## Contexto

En clase se resolvieron problemas de percentil con la distribución exponencial y con la normal. Un ejemplo es el tiempo de espera máximo en el 90% de los casos, cuando el promedio entre peticiones es de 0.5 segundos. En la normal, el profesor pidió el cálculo del percentil a un integrante del equipo. En la uniforme y en Gamma no se resolvió ningún problema de este tipo. Los apuntes y las tareas lo confirman.

El percentil p es el valor x que cumple P(X ≤ x) = p. Es la inversa de la función de distribución acumulada y se conoce como cuantil. La calculadora hoy no lo ofrece, y `docs/distribuciones.md` lo deja fuera por ahora.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Percentil en las cuatro distribuciones, con un método `quantile` en la interfaz | Descartada | El contrato sería el mismo para las cuatro, pero el profesor no puso ejercicios de percentil con la uniforme ni con Gamma. Gamma tendría que invertirse por bisección sin que ningún problema lo pida. |
| Percentil solo en la normal y la exponencial, donde se resolvió en clase | Elegida | Son las dos distribuciones con ejercicios de percentil. El equipo Gamma se ahorra la inversión. A cambio, cada distribución declara si ofrece el percentil y el campo responde con error en dos de las cuatro. |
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

Solo la normal y la exponencial ofrecen percentil. La interfaz `Distribution` tendrá el método opcional `quantile(p)`, con p entre 0 y 1 sin incluir los extremos. La normal y la exponencial lo implementan. La uniforme y Gamma no. La petición de evaluar aceptará el campo opcional `percentile`, un número entre 0 y 100 sin incluir los extremos, que es como se pide en clase. La API lo divide entre 100 antes de llamar a `quantile`. La respuesta traerá el campo `percentileValue` solo si la petición trae `percentile`. Un valor fuera de rango responde 400 con `INVALID_REQUEST`. Si la distribución no tiene `quantile`, una petición con `percentile` también responde 400 con `INVALID_REQUEST` y un mensaje en español que dice que esa distribución no ofrece percentil.

La batería `conformance` comprueba, en las distribuciones que tienen `quantile`, que la función acumulada evaluada en el cuantil devuelva p y que el cuantil no decrezca al crecer p.

Esta decisión no pasó por la votación del contrato del 14 de diciembre de 2026. Sale de los ejercicios del profesor, que se revisaron en los apuntes y las tareas.

## Consecuencias

**Buenas.** Los problemas de percentil resueltos en clase se pueden comprobar en la calculadora. La uniforme y Gamma no escriben una función que ningún ejercicio pide.

**Malas.** El campo `percentile` responde con error en dos de las cuatro distribuciones. El front tiene que saber cuáles lo ofrecen. Cómo lo sabe queda Por confirmar. El equipo Normal depende de un paquete más, `@stdlib/math-base-special-erfinv`, que debe instalarse junto al de erf antes de que el equipo empiece. El contrato crece un campo.

**Neutras.** Cuando se implemente, `docs/distribuciones.md` agrega la fórmula del percentil de la normal y de la exponencial. La probabilidad condicional sigue fuera de la calculadora. Si el profesor la pide, se registra aparte.

## Relacionadas

- [ADR 0003](0003-contrato-desde-zod.md) define el contrato que este registro amplía con un campo.
- [ADR 0007](0007-gamma-alpha-entero.md) fija alpha entero, lo que haría exacta la inversión de Gamma si un día se agrega.
- [docs/distribuciones.md](../distribuciones.md) describe las fórmulas de cada distribución.