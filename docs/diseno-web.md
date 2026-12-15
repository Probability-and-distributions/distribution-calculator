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

Un instrumento de medición sobrio que ocupa toda la pantalla. Las perillas son los parámetros: girar μ desplaza la curva y girar σ la ensancha. Las gráficas son el área principal.

Revisión del 14 de diciembre de 2026: Jesús rechazó la primera versión. Le pareció una tarjeta flotante con colores luminosos, cajas oscuras, cards con relieve, un LED de estado y demasiada animación. Esta sección y las siguientes ya describen la dirección aprobada después de esa revisión.

Dos materiales:

1. **Lienzo:** el gradiente azul llena la pantalla y se ve a través de todo.
2. **Vidrio:** una sola superficie clara y translúcida, de borde a borde, con el contenido encima. No hay cards: los bloques se separan con espacio.

## Qué se toma de cada referencia

| Referencia | Qué se toma |
| --- | --- |
| Boceto de Jesús | Parámetros a la izquierda, PDF arriba, CDF abajo y lecturas en una línea. Los sliders del boceto están tachados |
| GeneX | La PDF es el bloque grande. Bloques de distinto tamaño y mucho aire |
| Personal Finance | Marcadores sobre la curva con su valor al lado. Tramo resaltado dentro de la gráfica |
| Channel Analytics | Número grande con etiqueta chica abajo. Menú angosto que no compite |
| Riel de Pierre Sù | Píldora de vidrio con borde claro. El círculo activo sobresale |
| Riel verde y apps de casa | El ítem activo se une al cuerpo con un radio invertido |
| Botón con menú | Círculo activo con volumen y brillo interno. Nombre en un panel flotante |
| Kit esqueuomórfico | La idea de la perilla con marca y la escala solo en α. El relieve y el LED se descartaron en la revisión |

```text
 ╭─────╮
 │ ▁▔▁ │  uniforme                ┌─ perilla de σ ───────────────┐
 │     │                          │      ╭────────╮      ●       │
 │ ╭───┴──────────────╮           │    ╭─┤   ▮    ├─╮            │
 │ │ ◉ ⌒              │ cuerpo    │    │ │ ╭────╮ │ │            │
 │ ╰───┬──────────────╯           │    │ │ ╰────╯ │ │            │
 │ ╲_  │  exponencial             │    ╰─┤        ├─╯            │
 │ ╱╲_ │  gamma                   │      ╰────────╯              │
 ╰─────╯                          │  σ desviación estándar       │
                                  │  [ 1.0000 ]  campo numérico  │
                                  └──────────────────────────────┘
```

## Sistema visual

Color. El contraste se midió sobre el vidrio en su peor caso, encima de `#1E50A2`:

| Token | Valor | Uso | Contraste |
| --- | --- | --- | --- |
| `--glass` | blanco al 80% con desenfoque | Superficie de trabajo | |
| `--ink` | `#1E2126` | Texto y curva | 11.68 a 1 |
| `--ink-soft` | `#4A5059` | Etiquetas y ejes | 5.88 a 1 |
| `--accent` | `#4C6CB3` | Área del intervalo y marcas, sale del gradiente | 3.70 a 1, no es texto |
| `--alert-ink` | `#B3262C` | Mensaje de error | 4.70 a 1 |
| `--bg-deep`, `--bg-mid`, `--bg-light` | `#1E50A2`, `#4C6CB3`, `#A0D8EF` | Gradiente | |

Nada luminoso: sin neón, sin cian y sin fondos negros.

Tipografía: Switzer desde la API de Fontshare, pesos 400 y 600, escala 13, 15, 18, 24 y 40 px, números tabulares. Nunca archivos de fuente en el repo, por la licencia FFL.

Gráficas: Recharts directo sobre el vidrio, sin caja. La curva es una línea `--ink` de 1.5 px sobre un área gris muy suave. El intervalo se sombrea con `--accent`. Las guías son líneas punteadas en `--ink-soft`.

Perillas: planas y finas, con un aro de 1 px, una marca y su campo numérico al lado. Sin sombra, sin relieve y sin LED.

Espaciado en múltiplos de 4. Íconos: solo la silueta SVG de cada curva en el riel.

## Layout

```text
┌──────┬──────────────────────────────────────────────────────┐
│ riel │ Normal  [0, ∞)                                       │
│      │  μ ◯ [0]        PDF, unos 60% del alto               │
│      │  σ ◯ [1]                                             │
│      │  Intervalo      CDF, unos 40%                        │
│      │  Percentil      Media   Varianza   Desv. estándar    │
└──────┴──────────────────────────────────────────────────────┘
```

- Escritorio, 1280 px o más: el riel a la izquierda, sobre el gradiente. El vidrio ocupa el resto de la ventana. Los controles van en una columna y las gráficas crecen hasta llenar el alto.
- Tableta, de 768 a 1279 px: los controles pasan arriba de las gráficas, en una fila.
- Móvil, menos de 768 px: el riel va como barra inferior. Orden: nombre, PDF, lecturas, perillas, CDF, intervalo y percentil.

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
| Perilla | Draggable de GSAP con `snap` en α | Cálculo propio de ángulos |
| Transformación de la curva | Un tween de un progreso de 0 a 1 que mezcla la serie vieja con la nueva | Librería de interpolación |
| Formato | `Intl.NumberFormat("es-MX", { maximumFractionDigits: 4 })` | Librería de formato |
| Fondo | Gradiente en CSS con los colores de feralui y grano en SVG | Copiar el código exportado, sin licencia encontrada |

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

Solo dos cosas se mueven: la curva pasa de su forma vieja a la nueva en 0.45 s con `power2.inOut`, y las lecturas cuentan hasta su valor nuevo. Mientras se arrastra una perilla, las dos cambian directo. Con movimiento reducido, nada se anima.

No hay encendido al cargar, línea de escaneo, rebotes, inercia ni animación del riel. El estado no se ve: se anuncia a los lectores de pantalla. Un error se muestra dentro del área de la gráfica, con el botón "Reintentar".

## Estado real de la API

- La normal y la exponencial devuelven 0 en `pdf` y `cdf` en `main`. Sus equipos aún no integran las fórmulas. El diseño se revisa con la uniforme y la gamma.
- Ninguna distribución tiene `quantile`. El percentil responde 400 hasta que los equipos lo agreguen. El control se prueba con respuestas simuladas.

## Por confirmar

- Licencia del código exportado por feralui, antes de subir `StaticGradient.tsx`.
- Plataforma de despliegue: Render, Railway o Fly.io, y si soporta Node 26 y pnpm 12.
- Si después de ver el gradiente estático se quiere el vivo.
