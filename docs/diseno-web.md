# Diseño del front

Guía para construir `apps/web`. Escrita el 14 de diciembre de 2026.

## Intención

La persona elige una distribución, mueve sus parámetros y ve al instante la densidad, la acumulada, la media, la varianza y la desviación estándar. La pantalla responde una pregunta: qué forma tiene esta distribución con estos parámetros y qué probabilidad deja en un intervalo.

El público son estudiantes de Probabilidad y Estadística y quien revise el portafolio. El estudiante necesita ver la relación entre parámetro y forma. El revisor necesita ver criterio de diseño en 10 segundos.

## Metas y antimetas

Metas:

- Se entiende en 5 segundos qué distribución se ve y cómo cambiarla.
- Girar una perilla cambia la curva sin trabas y sin saltos de layout.
- El área sombreada de la PDF se lee como la altura entre dos líneas de la CDF, sin texto que lo explique.

Antimetas. Si pasa alguna, el front falló aunque funcione:

- Parece un dashboard genérico: cards iguales, íconos sin función, negritas por todas partes.
- Un rango inventado en un control. Por eso no hay sliders con mínimo y máximo.
- El front calcula una fórmula.

Fuera de alcance: tema oscuro o claro adicional, gradiente vivo, router, crear cuentas o publicar.

## Concepto

Un instrumento de laboratorio, como un osciloscopio de mesa.

| Pieza física | Función |
| --- | --- |
| Perilla | Un parámetro. Girar μ desplaza la curva, girar σ la ensancha |
| Pantalla oscura empotrada | La gráfica. PDF arriba y CDF abajo |
| LED con texto | Estado: Listo, Calculando o Error |
| Grabado en el panel | Las lecturas de media, varianza y desviación estándar |

Tres materiales: gradiente de feralui al fondo, vidrio solo en el riel y aluminio claro con relieve en el cuerpo.

## Qué se toma de cada referencia

| Referencia | Qué se toma |
| --- | --- |
| Boceto de Jesús | Parámetros a la izquierda, PDF arriba, CDF abajo y lecturas en una línea. Los sliders del boceto están tachados |
| GeneX | La PDF es el bloque grande. Bloques de distinto tamaño y mucho aire |
| Personal Finance | Marcadores sobre la curva con su valor al lado. Tramo resaltado dentro de la gráfica. Pantalla oscura en panel claro |
| Channel Analytics | Número grande con etiqueta chica abajo. Menú angosto que no compite |
| Riel de Pierre Sù | Píldora de vidrio con borde claro. El círculo activo sobresale |
| Riel verde y apps de casa | El ítem activo se une al cuerpo con un radio invertido |
| Botón con menú | Círculo activo con volumen y brillo interno. Nombre en un panel flotante |
| Kit esqueuomórfico | Perilla con anillo, marca y LED cian. Escala solo en α. Interruptor en píldora. Botones que se hunden |

```text
 ╭─────╮
 │ ▁▔▁ │  uniforme                ┌─ perilla de σ ───────────────┐
 │     │                          │      ╭────────╮      ●       │
 │ ╭───┴──────────────╮           │    ╭─┤   ▮    ├─╮    LED     │
 │ │ ◉ ⌒              │ cuerpo    │    │ │ ╭────╮ │ │            │
 │ ╰───┬──────────────╯           │    │ │ ╰────╯ │ │            │
 │ ╲_  │  exponencial             │    ╰─┤        ├─╯            │
 │ ╱╲_ │  gamma                   │      ╰────────╯              │
 ╰─────╯                          │  σ desviación estándar       │
                                  │  [ 1.0000 ]  campo numérico  │
                                  └──────────────────────────────┘
```

## Sistema visual

Color. Valores medidos con `check_palette.py` sobre `--body`:

| Token | Valor | Uso | Contraste |
| --- | --- | --- | --- |
| `--body` | `#D9DBDE` | Cuerpo | |
| `--body-shade` | `#B8BBC0` | Relieves | |
| `--ink` | `#1E2126` | Texto | 11.64 a 1 |
| `--ink-soft` | `#4A5059` | Etiquetas | 5.86 a 1 |
| `--screen` | `#161B22` | Pantallas | |
| `--trace` | `#3BE8D0` | Curva y LED, solo sobre `--screen` | 11.24 a 1 sobre `--screen` |
| `--trace-ink` | `#00665B` | Acento como texto | 4.96 a 1. El propuesto `#00776A` daba 3.94 |
| `--alert` | `#D6343A` | LED de error | |
| `--alert-ink` | `#B3262C` | Mensaje de error | 4.69 a 1. `#D6343A` daba 3.43 |

Tipografía: Switzer desde la API de Fontshare, pesos 400 y 600, escala 13, 15, 18, 24 y 40 px, números tabulares. Nunca archivos de fuente en el repo, por la licencia FFL.

Espaciado en múltiplos de 4. Relieve con dos sombras y un degradado, sin imágenes. Radios con jerarquía: cuerpo grande, pantalla mediana, controles redondos.

Íconos: solo la silueta SVG de cada curva en el riel. Sin librería de íconos.

## Layout

- Escritorio, 1280 px o más: riel vertical, perillas a la izquierda, PDF y CDF a la derecha en proporción 3 a 2, lecturas en una línea debajo.
- Tableta, de 768 a 1279 px: perillas en una fila arriba de las pantallas. Riel vertical.
- Móvil, menos de 768 px: riel como barra inferior. Orden: nombre y LED, PDF, lecturas, perillas, CDF, intervalo y percentil.

## Cómo se construye: front limpio sin sobreingeniería

Regla: lo que ya da la plataforma o una dependencia fijada no se reescribe.

| Necesidad | Se resuelve con | No se hace |
| --- | --- | --- |
| Navegación | `history.pushState` y el evento `popstate` | Router |
| Datos de cada distribución | Una sola petición a `GET /api/v1/distributions`, en caché de TanStack Query. Trae nombre, soporte y el `title` de cada parámetro | Una petición por distribución |
| Evaluar | `useQuery` con `placeholderData: keepPreviousData` y espera de 120 ms | Estado global o store |
| Cliente | `hc<AppType>` de Hono | Tipos escritos a mano |
| Validación | React Hook Form con `zodResolver(distributions[id].paramsSchema)` y `z.config(z.locales.es())` | Esquemas duplicados |
| Tooltip sincronizado | `syncId` de Recharts | Tooltip propio |
| Intervalo y percentil en gráfica | `ReferenceArea`, `ReferenceLine` y `ReferenceDot` de Recharts | SVG propio |
| Perilla | Draggable de GSAP con `inertia` y `snap` | Cálculo propio de ángulos |
| Cambio del riel | Flip de GSAP | |
| Transformación de la curva | Un tween de un progreso de 0 a 1 que mezcla la serie vieja con la nueva | Librería de interpolación |
| Formato | `Intl.NumberFormat("es-MX", { maximumFractionDigits: 4 })` | Librería de formato |
| Fondo | `StaticGradient.tsx` de feralui, de 3 kB | El motor de 452 kB |

Atajo con límite conocido: el front importa `distributions[id].paramsSchema` desde `@calc/distributions`. El esquema vive en el mismo archivo que las fórmulas, así que su código entra al bundle aunque el front nunca lo llame. Se mide en el paso de rendimiento. Si pesa, se pide a los equipos separar el esquema en su propio archivo.

Carpetas en `apps/web/src`, una por tema y archivos de menos de 300 líneas:

```text
main.tsx            arranque, QueryClient y z.config
App.tsx             layout y ruta actual
api.ts              cliente hc y useEvaluate
format.ts           formato de números y etiqueta del intervalo
motion.ts           gsap.defaults y matchMedia
styles/tokens.css   variables
background/StaticGradient.tsx
rail/Rail.tsx
knob/Knob.tsx
params/ParamsPanel.tsx
screens/PdfScreen.tsx y CdfScreen.tsx
readings/Readings.tsx
status/StatusLed.tsx
```

## Movimiento

`gsap.defaults()` con `power3.out`. Duraciones 0.2, 0.45 y 0.9 s. Escalonado 0.04 s. Rebote de controles `elastic.out(1, 0.6)`. Momento principal: el encendido, de menos de 1.2 s, sin bloquear los controles. Todo dentro de `gsap.matchMedia()`. Con movimiento reducido los cambios son directos. Mientras se arrastra, la curva y las lecturas cambian sin animación.

## Estado real de la API

- La normal y la exponencial devuelven 0 en `pdf` y `cdf` en `main`. Sus equipos aún no integran las fórmulas. El diseño se revisa con la uniforme y la gamma.
- Ninguna distribución tiene `quantile`. El percentil responde 400 hasta que los equipos lo agreguen. El control se prueba con respuestas simuladas.

## Por confirmar

- Licencia del código exportado por feralui, antes de subir `StaticGradient.tsx`.
- Plataforma de despliegue: Render, Railway o Fly.io, y si soporta Node 26 y pnpm 12.
- Si después de ver el gradiente estático se quiere el vivo.
