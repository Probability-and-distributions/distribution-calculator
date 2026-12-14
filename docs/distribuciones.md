# Distribuciones

Qué significa cada parámetro de las cuatro distribuciones, cuáles son sus fórmulas y cómo se calcula la probabilidad de un intervalo. Este documento fija las convenciones. Si un equipo duda de qué significa un parámetro, la respuesta está aquí.

## Fórmulas

Cada densidad fija qué significan sus parámetros. La media y la varianza se calculan a partir de ellos.

| Distribución | Parámetros | Densidad | Media | Varianza |
|---|---|---|---|---|
| Uniforme | $a < b$ | $\dfrac{1}{b-a}$, para $a \le x \le b$ | $\dfrac{a+b}{2}$ | $\dfrac{(b-a)^2}{12}$ |
| Normal | $\mu$, $\sigma > 0$ | $\dfrac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}}$ | $\mu$ | $\sigma^2$ |
| Exponencial | $\lambda > 0$ (tasa) | $\lambda e^{-\lambda x}$, para $x \ge 0$ | $\dfrac{1}{\lambda}$ | $\dfrac{1}{\lambda^2}$ |
| Gamma | $\alpha \in \{1, 2, \dots, 700\}$, $\theta > 0$ (escala) | $\dfrac{x^{\alpha-1}e^{-x/\theta}}{\Gamma(\alpha)\,\theta^{\alpha}}$, para $x \ge 0$ | $\alpha\theta$ | $\alpha\theta^2$ |

## Convenciones de parámetros

Dos parámetros se confunden con su inverso, así que conviene fijarlos.

| Distribución | Parámetro | Significado | Ejemplo |
|---|---|---|---|
| Exponencial | $\lambda$ | Tasa. Es el inverso de la media. | Una espera media de 0.5 s equivale a $\lambda = 2$. |
| Gamma | $\theta$ | Escala. Cumple $\theta = 1/\lambda$. | Con $\alpha = 1$ y $\theta = 2$ se obtiene la exponencial con $\lambda = 0.5$. |

Gamma acepta solo valores enteros de $\alpha$, de 1 a 700. Con $\alpha$ entero la función de distribución acumulada es una suma finita y exacta. La decisión está en el [ADR 0007](adr/0007-gamma-alpha-entero.md).

La relación entre las dos distribuciones se usa como prueba: una Gamma con $\alpha = 1$ y escala $\theta$ debe dar los mismos resultados que la exponencial con tasa $\lambda = 1/\theta$.

## Un ejemplo con SciPy

Para una Gamma con $\alpha = 3$ y $\theta = 2$, la media es $\alpha\theta = 6$ y la varianza es $\alpha\theta^2 = 12$. SciPy recibe la escala con el nombre `scale`.

```python
from scipy import stats

gamma = stats.gamma(a=3, scale=2)
gamma.mean()                    # 6.0
gamma.var()                     # 12.0
gamma.cdf(4)                    # P(X < 4) = 0.3233
gamma.sf(8)                     # P(X > 8) = 0.2381
gamma.cdf(8) - gamma.cdf(4)     # P(4 < X < 8) = 0.4386
```

La exponencial con $\lambda = 0.5$ se escribe en SciPy con `scale = 1 / 0.5`, es decir `stats.expon(scale=2)`. Con $\alpha = 1$ y $\theta = 2$, `stats.gamma(a=1, scale=2).cdf(3)` y `stats.expon(scale=2).cdf(3)` dan el mismo valor, 0.7769. Los valores se calcularon con SciPy 1.18.1.

## Probabilidad de un intervalo

La calculadora responde preguntas como $P(X > 5)$ o $P(40 < X < 70)$ con la función de distribución acumulada $F$ de cada distribución.

$$
\begin{aligned}
P(x_1 < X < x_2) &= F(x_2) - F(x_1) \\
P(X > x_1) &= 1 - F(x_1) \\
P(X < x_2) &= F(x_2)
\end{aligned}
$$

Si se deja un límite vacío, el intervalo queda abierto de ese lado. Los parámetros inválidos devuelven un mensaje de error en español, tanto en el formulario como en la API.


