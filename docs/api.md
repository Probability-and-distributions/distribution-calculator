# API

Esta referencia documenta la funcionalidad de la API para la calculadora. Se abarcan las rutas existentes, funcionalidad, parámetros, respuesta y manejo de errores. La API publica su propia documentación en `/docs` y `/openapi.json`, generada desde el código, y esa es la fuente de verdad. Este archivo es la guía para entenderla. Si deseas saber cómo se construye, lee `docs/arquitectura.md`.

## Rutas

En el servidor local la dirección base es `http://localhost:3000`. Estas son las rutas disponibles:

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/health` | Te responde si el servidor está funcionando |
| GET | `/api/v1/distributions` | Lista la información de las cuatro distribuciones |
| GET | `/api/v1/distributions/{id}` | Devuelve la información de una distribución |
| POST | `/api/v1/distributions/{id}/evaluate` | Calcula la serie, las estadísticas y, si se pide, una probabilidad |
| GET | `/openapi.json` | Descripción de la API en formato OpenAPI, un estándar para describir APIs. Se genera desde los esquemas |
| GET | `/docs` | Página con la documentación, donde también se puede probar la API |

En las rutas, `{id}` es el id de la distribución. Estos son los valores válidos:

| Valor de `{id}` | Distribución | Ejemplo de ruta |
| --- | --- | --- |
| `uniform` | Uniforme | `/api/v1/distributions/uniform` |
| `normal` | Normal | `/api/v1/distributions/normal` |
| `exponential` | Exponencial | `/api/v1/distributions/exponential` |
| `gamma` | Gamma | `/api/v1/distributions/gamma` |

## Información de una distribución

Se devuelve lo que la interfaz web necesita para dibujar el formulario: el nombre, el soporte y las reglas de los parámetros.

La ruta `GET /api/v1/distributions` devuelve la información de las cuatro distribuciones.

### Cómo funciona

`GET /api/v1/distributions/{id}` no lleva cuerpo, solo recibe el id en la ruta. El campo `id` es obligatorio en la ruta. Te devolverá la información de la distribución. Para ello consulta los `id` manejados en la sección anterior. 

### Ejemplo de llamada

```bash
curl http://localhost:3000/api/v1/distributions/gamma
```

### Ejemplo de respuesta

```json
{
  "id": "gamma",
  "name": "Gamma",
  "support": "[0, ∞)",
  "maxPoints": 1000,
  "parameters": {
    "type": "object",
    "required": ["alpha", "theta"],
    "properties": {
      "alpha": { "type": "integer", "minimum": 1, "maximum": 700, "title": "α (forma)" },
      "theta": { "type": "number", "exclusiveMinimum": 0, "title": "θ (escala)" }
    }
  }
}
```

### Campos de la respuesta

| Campo | Qué hace | Ejemplo |
| --- | --- | --- |
| `id` | Identifica la distribución. Es el mismo valor que va en la ruta | `"gamma"` |
| `name` | Nombre de la distribución para mostrar en pantalla | `"Gamma"` |
| `support` | Conjunto de valores de x donde la distribución tiene densidad | `"[0, ∞)"` |
| `maxPoints` | Máximo de `points` que acepta la evaluación | `1000` |
| `parameters` | JSON Schema de los parámetros. Lo genera Zod desde el mismo esquema que valida la petición, así que no puede contradecir la validación. El ejemplo lo abrevia | Los parámetros `alpha` y `theta`, con su tipo y su restricción |

### Errores posibles

Si el id no existe, responde 404 con `UNKNOWN_DISTRIBUTION`. Todos los errores se explican en la sección Respuestas y errores.

## Evaluar una distribución

Calcula la densidad y la función de distribución acumulada en una lista de valores de x, junto con la media, la varianza y la desviación estándar. Opcionalmente calcula también la probabilidad de un intervalo.

### Parámetros

`POST /api/v1/distributions/{id}/evaluate` lleva el id en la ruta y un cuerpo en JSON.

| Campo | Dónde va | Obligatorio | Qué hace | Ejemplo |
| --- | --- | --- | --- | --- |
| `id` | En la ruta | Sí | Dice cuál distribución se evalúa | `gamma` |
| `params` | En el cuerpo | Sí | Los parámetros de la distribución. La tabla de abajo dice cuáles son | `{ "alpha": 3, "theta": 0.5 }` |
| `points` | En el cuerpo | No | Cuántos valores de x se calculan. Va de 2 a 1000 y vale 200 si no se envía | `200` |
| `range` | En el cuerpo | No | La parte del eje x que se dibuja, con `from` menor que `to`. Sin este campo, la distribución elige un rango que se vea bien | `{ "from": 0, "to": 6 }` |
| `interval` | En el cuerpo | No | Un intervalo para calcular una probabilidad. Es opcional y se explica más abajo | `{ "from": 1, "to": 2 }` |
| `percentile` | En el cuerpo | No | Un percentil entre 0 y 100, sin incluir los extremos. Solo la normal y la exponencial lo ofrecen. Se explica más abajo | `90` |

No confundas `range` con `interval`. Uno no cambia al otro.

| Campo | Qué decide | Dónde se ve en la respuesta |
| --- | --- | --- |
| `range` | Qué parte del eje x se dibuja | En los valores de x de `series` |
| `interval` | Qué probabilidad se calcula | En el campo `probability` |

### Parámetros de cada distribución

Estos son los campos que van dentro de `params`. Cada distribución tiene los suyos. Las fórmulas completas están en `docs/distribuciones.md`.

#### Uniforme

Se usa con `{id}` igual a `uniform`. Ejemplo de `params`: `{ "a": 2, "b": 5 }`

| Parámetro | Qué es | Restricción |
| --- | --- | --- |
| `a` | Extremo izquierdo | Menor que `b` |
| `b` | Extremo derecho | Mayor que `a` |

#### Normal

Se usa con `{id}` igual a `normal`. Ejemplo de `params`: `{ "mu": 0, "sigma": 1 }`

| Parámetro | Qué es | Restricción |
| --- | --- | --- |
| `mu` | La media | Cualquier número |
| `sigma` | La desviación estándar | Mayor que 0 |

#### Exponencial

Se usa con `{id}` igual a `exponential`. Ejemplo de `params`: `{ "lambda": 0.5 }`

| Parámetro | Qué es | Restricción |
| --- | --- | --- |
| `lambda` | La tasa. La media es 1 / lambda | Mayor que 0 |

#### Gamma

Se usa con `{id}` igual a `gamma`. Ejemplo de `params`: `{ "alpha": 3, "theta": 0.5 }`

| Parámetro | Qué es | Restricción |
| --- | --- | --- |
| `alpha` | La forma | Entero entre 1 y 700 |
| `theta` | La escala. La media es alpha por theta | Mayor que 0 |

La escala de la gamma y la tasa de la exponencial son inversas: theta = 1 / lambda. Por eso la gamma con alpha 1 y theta 2 es la exponencial con lambda 0.5.

### Ejemplo de llamada

```bash
curl -X POST http://localhost:3000/api/v1/distributions/gamma/evaluate \
  -H "Content-Type: application/json" \
  -d '{ "params": { "alpha": 3, "theta": 0.5 }, "points": 200 }'
```

### Ejemplo de respuesta

```json
{
  "id": "gamma",
  "params": { "alpha": 3, "theta": 0.5 },
  "stats": { "mean": 1.5, "variance": 0.75, "stdDev": 0.8660254037844386 },
  "range": { "from": 0, "to": 5.830127018922193 },
  "series": [
    { "x": 0, "pdf": 0, "cdf": 0 },
    { "x": 0.029297, "pdf": 0.003238, "cdf": 0.000032 }
  ]
}
```

El ejemplo muestra solo 2 de los 200 puntos de `series` y escribe `x`, `pdf` y `cdf` con 6 decimales para que quepan. La API envía los números completos, sin redondear. La interfaz web los redondea a 4 decimales solo al mostrarlos.

### Campos de la respuesta

| Campo | Qué hace | Ejemplo |
| --- | --- | --- |
| `id` | El id de la distribución | `"gamma"` |
| `params` | Los parámetros que se enviaron | `{ "alpha": 3, "theta": 0.5 }` |
| `stats` | La media `mean`, la varianza `variance` y la desviación estándar `stdDev` | `{ "mean": 1.5, … }` |
| `range` | La parte del eje x que cubre la serie | `{ "from": 0, "to": 5.83 }` |
| `series` | Una lista de puntos. Cada punto tiene `x`, la densidad en x `pdf` y la función de distribución acumulada en x `cdf` | `{ "x": 0, "pdf": 0, "cdf": 0 }` |
| `probability` | Solo aparece si la petición trae `interval` | `0.4385731106295192` |
| `percentileValue` | El valor x del percentil pedido. Solo aparece si la petición trae `percentile` | Sin ejemplo todavía |

### Probabilidad de un intervalo, opcional

Esta parte es opcional. Si el equipo no la implementa, la API funciona igual y la respuesta no cambia.

Con `interval` en el cuerpo, la respuesta agrega el campo `probability`. Es la probabilidad de que X caiga en ese intervalo. Se calcula con F, la función de distribución acumulada, la misma que se devuelve en `cdf`.

| Qué se envía en `interval` | Qué se calcula | Fórmula |
| --- | --- | --- |
| `from` y `to` | La probabilidad entre los dos valores | P(x₁ < X < x₂) = F(x₂) − F(x₁) |
| Solo `from` | La probabilidad de quedar por encima de `from` | P(X > x₁) = 1 − F(x₁) |
| Solo `to` | La probabilidad de quedar por debajo de `to` | P(X < x₂) = F(x₂) |

Aquí x₁ es `from` y x₂ es `to`. Si se envían los dos, `from` debe ser menor que `to`.

Ejemplo: con `"interval": { "from": 1, "to": 2 }` la respuesta trae `"probability": 0.4385731106295192`. Es P(1 < X < 2) para la gamma de este ejemplo.

### Percentil, opcional

Con `percentile` en el cuerpo, la respuesta agrega el campo `percentileValue`. Es el valor x que cumple P(X ≤ x) = p, con p igual a `percentile` entre 100. Por ejemplo, `90` pide el valor que deja por debajo el 90% de los casos.

Solo la normal y la exponencial ofrecen percentil. Con la uniforme o con la gamma, una petición con `percentile` responde 400 con `INVALID_REQUEST` y el detalle "Esta distribución no ofrece percentil.". La razón está en el [ADR 0011](adr/0011-percentil-de-cada-distribucion.md).

### Errores posibles

Esta ruta puede responder con estos errores:

| Qué pasó | Código HTTP | `code` |
| --- | --- | --- |
| El cuerpo está mal armado: JSON mal formado, `points` fuera de 2 a 1000 o un `range` con `from` mayor que `to` | 400 | `INVALID_REQUEST` |
| `percentile` no está entre 0 y 100, o la distribución no ofrece percentil | 400 | `INVALID_REQUEST` |
| Los parámetros no cumplen su regla, por ejemplo `alpha` 2.5 en la gamma | 400 | `INVALID_PARAMS` |
| El id no existe | 404 | `UNKNOWN_DISTRIBUTION` |
| Falla el cálculo o ocurre otro fallo interno | 500 | `CALCULATION_ERROR` o `INTERNAL_ERROR` |

Cada código se explica en [Respuestas y errores](#respuestas-y-errores).

## Respuestas y errores

### Códigos HTTP

Toda respuesta trae un código HTTP, que es el número de estado. No es lo mismo que el campo `code` del error, que se explica más abajo.

| Código HTTP | Qué significa | Cuándo pasa | Qué hacer |
| --- | --- | --- | --- |
| 200 | Salió bien | La petición es válida y se calculó | Leer el cuerpo de la respuesta |
| 400 | La petición está mal | El JSON está mal formado, un campo está fuera de rango o un parámetro no cumple su regla | Corregir la petición con ayuda de `details` |
| 404 | No existe lo pedido | El id no está entre los cuatro | Usar `uniform`, `normal`, `exponential` o `gamma` |
| 500 | Falló el servidor | Una fórmula devolvió NaN o infinito con parámetros válidos, o hubo otra excepción. Si los parámetros dan una media, una varianza o un rango infinitos, la respuesta es 400 con `INVALID_PARAMS` | No depende de quien llama. Reportarlo con la petición que lo provocó |

Los errores 500 nunca muestran el detalle interno a quien llama a la API. El servidor lo guarda en su registro.

### Forma del error

Todos los errores tienen la misma forma. Este es el resultado de enviar `"params": { "alpha": 2.5, "theta": 0 }`, que responde 400:

```json
{
  "error": {
    "code": "INVALID_PARAMS",
    "message": "Los parámetros no son válidos.",
    "details": [
      { "field": "params.alpha", "message": "alpha debe ser un entero" },
      { "field": "params.theta", "message": "theta debe ser mayor que 0" }
    ]
  }
}
```

| Campo | Qué contiene | Ejemplo |
| --- | --- | --- |
| `code` | El identificador que usa el código para reconocer cuál error fue | `"INVALID_PARAMS"` |
| `message` | El texto para la persona, en español | `"Los parámetros no son válidos."` |
| `details` | Una lista con cada parámetro que tiene problema y su mensaje, también en español | `{ "field": "params.alpha", "message": "alpha debe ser un entero" }` |

### Códigos de error

| `code` | Código HTTP | Cuándo pasa | Ejemplo de causa |
| --- | --- | --- | --- |
| `INVALID_REQUEST` | 400 | La petición está mal armada | JSON mal formado, `"points": 5000` o un `range` con `from` mayor que `to` |
| `INVALID_PARAMS` | 400 | Los parámetros no cumplen su regla | `"alpha": 2.5` o `"theta": 0` |
| `UNKNOWN_DISTRIBUTION` | 404 | El id no existe | `/api/v1/distributions/beta/evaluate` |
| `CALCULATION_ERROR` | 500 | Una fórmula devolvió NaN o infinito | Un error de cálculo dentro de una distribución |
| `INTERNAL_ERROR` | 500 | Cualquier otra excepción | Un fallo que no es de los anteriores |
