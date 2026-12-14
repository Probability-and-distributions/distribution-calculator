# ADR 0007. Gamma con alpha entero

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

No hay SciPy en el backend, así que cada equipo programa sus fórmulas. El grupo acordó que alpha sea un entero. **Por confirmar:** quién lo propuso y por qué, para resumirlo aquí en una frase.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Alpha entero con función acumulada de forma cerrada | Elegida | La función acumulada es una suma finita y exacta. |
| Alpha real con la función gamma incompleta | Descartada por ahora | Exige programar la función gamma incompleta sin ayuda de una biblioteca. |

### Qué dicen los datos

Se programó la función acumulada de forma cerrada, una suma finita de alpha términos, y se comparó con scipy.special.gammainc en 400 valores de x para cada alpha, con escala 1.

| Alpha | Términos de la suma | Error máximo contra SciPy |
| --- | --- | --- |
| 1 | 1 | 2.2e-16 |
| 10 | 10 | 5.6e-16 |
| 50 | 50 | 1.1e-15 |
| 100 | 100 | 1.6e-15 |

El error crece despacio con alpha y sigue muy por debajo de lo que se muestra en pantalla, que son 4 decimales. La suma exacta alcanza para los valores de alpha que usará la calculadora. Medido el 10 de diciembre de 2026 con SciPy 1.18.1.

## Decisión

Alpha será un entero mayor o igual a 1.

El máximo de alpha es 700. Lo pidió el equipo Gamma y el comité lo aceptó.

## Consecuencias

**Buenas.** La función acumulada es una suma finita y exacta.

**Malas.** No se puede calcular una Gamma con alpha no entero, por ejemplo alpha 2.5.

Con alpha 700 una suma ingenua pierde precisión. La suma parte de e^(-x/theta), que vale 0 cuando x/theta pasa de unos 745. Ese punto cae dentro de defaultRange cuando alpha crece, y desde alpha cerca de 690 el error ya se nota. El equipo Gamma debe calcular la suma de forma estable, por ejemplo en escala logarítmica.

| Alpha | Error máximo de la suma ingenua contra SciPy |
| --- | --- |
| 600 | 4.7e-15 |
| 700 | 4.1e-2 |
| 800 | 9.8e-1 |

Con theta 1 y 400 valores de x hasta defaultRange. Lo detecta una prueba con alpha 700 contra SciPy. `conformance` también lo detecta si se llama con alpha 700, porque el error supera su tolerancia de 0.005. Medición hecha en otro entorno el 14 de diciembre de 2026 con SciPy 1.18.1.

**Neutras.** Permitir alpha real después solo cambia el archivo de Gamma y sus pruebas.

## Relacionadas

- [ADR 0010](0010-tasa-y-escala.md) fija la convención de escala de Gamma.
