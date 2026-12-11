# ADR 0005. Front con React

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

La interfaz es un formulario por distribución, dos gráficas y tres números. Este registro junta cuatro elecciones porque el front es chico y las cuatro se usan juntas. Si alguna cambia, se reemplaza el registro entero con uno nuevo.

## Opciones

| Parte | Opción | Resultado | Razón |
| --- | --- | --- | --- |
| Framework | React con Vite | Elegida | Es la más usada del par, con 10.2 veces las descargas semanales de Vue. Si el grupo tuvo otro motivo, no quedó registrado. |
| Framework | Vue | Descartada | Pesa menos, 25.6 kB contra 68.8. Se descartó porque Recharts y React Hook Form solo funcionan con React, y React tiene 10.2 veces las descargas semanales. Si el grupo tuvo otro motivo, no quedó registrado. |
| Gráficas | Recharts | Elegida | Se usa como componentes de React y es la más usada del par, con 3.8 veces las descargas semanales de Chart.js. Si el grupo tuvo otro motivo, no quedó registrado. |
| Gráficas | Chart.js | Descartada | Dibuja en canvas, así que el estilo con CSS no se aplica, y para usarla con React necesita un paquete aparte, `react-chartjs-2`. Pesa menos, 57.4 kB contra 126.1. Si el grupo tuvo otro motivo, no quedó registrado. |
| Formulario | React Hook Form con @hookform/resolvers | Elegida | El formulario usa el mismo esquema de parámetros que la API, con los mismos mensajes. |
| Formulario | Formulario a mano | Descartada | Habría que repetir la validación que ya existe en el esquema. |
| Respuestas de la API | TanStack Query | Elegida | Evita que una respuesta vieja pise a una nueva cuando la persona escribe rápido. |

### Qué tan usadas son las opciones

![Barras horizontales. Descargas semanales en millones: React 290.4, Vue 28.6, Recharts 72.3, Chart.js 19.2.](img/0005-descargas.svg)

Fuente: API de descargas de npm, semana del 3 al 9 de diciembre de 2026.

Las descargas miden adopción y no calidad. Recharts solo funciona con React y Chart.js funciona sin framework, así que la comparación de gráficas es aproximada. React Hook Form y TanStack Query no tienen alternativa comparada en este registro.

### Cuánto pesa cada opción

![Barras horizontales. Tamaño con gzip en kB: React 68.8, Vue 25.6, Recharts 126.1, Chart.js 57.4, React Hook Form 13.1, TanStack Query 10.0.](img/0005-peso.svg)

Medición propia con esbuild, 10 de diciembre de 2026, una sola corrida.

En peso, las opciones elegidas pierden: React comprimido pesa 2.7 veces lo que Vue, y Recharts 2.2 veces lo que Chart.js. Para una calculadora que corre en una demostración, esa diferencia se acepta. Cada medición armó con esbuild un programa mínimo que usa solo lo necesario de cada biblioteca.

## Decisión

Usaremos React con Vite, React Hook Form con @hookform/resolvers, Recharts y TanStack Query. Las versiones exactas están en `package.json`.

## Consecuencias

**Buenas.** El formulario y la API validan con el mismo esquema y muestran los mismos mensajes.

**Malas.** Son cuatro bibliotecas que mantener al día. React y Recharts pesan más que Vue y Chart.js, como muestra la segunda gráfica.

**Neutras.** Cambiar una de ellas toca solo el front y no cambia el contrato de la API.

## Relacionadas

- [ADR 0003](0003-contrato-desde-zod.md) define el esquema que comparten el formulario y la API.
