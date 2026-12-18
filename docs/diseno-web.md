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

- Parece un dashboard genérico: tarjetas iguales sin jerarquía, íconos sin función, negritas por todas partes.
- Un rango inventado en un control. Por eso no hay sliders con mínimo y máximo.
- Un campo que deja escribir letras u otros valores que la API rechazaría.
- El front calcula una fórmula.

Fuera de alcance: un segundo tema, router, crear cuentas o publicar.

## Concepto

Un instrumento de medición sobrio que ocupa toda la pantalla. Las perillas son los parámetros: girar μ desplaza la curva y girar σ la ensancha. Las gráficas son el área principal.

Revisiones del 14 de diciembre de 2026:

1. Jesús rechazó la primera versión: tarjeta flotante, colores luminosos, cajas con relieve, un LED de estado y demasiada animación.
2. Rechazó también la segunda, de vidrio sobre gradiente: el gradiente casi no se veía, la pantalla se sentía vacía y el riel no se unía a nada.
3. Aprobó la dirección actual: fondo oscuro con una paleta propia, el riel unido al panel de filtros, una tarjeta para cada gráfica, tarjetas para los estadísticos y las fórmulas en LaTeX.

Tres piezas:

1. **Panel:** el riel y los filtros forman una sola pieza. El ítem activo es una pestaña que se une al cuerpo del panel con esquinas cóncavas.
2. **Tablero:** la densidad en la tarjeta grande, la acumulada debajo y tres tarjetas de estadísticos al final. Cada tarjeta lleva su fórmula.
3. **Pieza del intervalo:** la probabilidad del intervalo sale del borde de la densidad hacia la acumulada. Es el único elemento que rompe la retícula, porque conecta las dos gráficas.

## Qué se toma de cada referencia

| Referencia | Qué se toma |
| --- | --- |
| Boceto de Jesús | Parámetros a la izquierda, PDF arriba, CDF abajo y lecturas en una línea. Los sliders del boceto están tachados |
| GeneX | La PDF es el bloque grande. Bloques de distinto tamaño y mucho aire |
| Personal Finance | Marcadores sobre la curva con su valor al lado. Tramo resaltado dentro de la gráfica |
| Channel Analytics | Número grande con etiqueta chica abajo. Menú angosto que no compite |
| Riel de Pierre Sù | El círculo activo sobresale de la columna |
| Riel verde y apps de casa | El ítem activo se une al cuerpo con un radio invertido |
| Botón con menú | Nombre de cada distribución en un panel flotante al pasar el cursor |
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

Color. El contraste se midió con `check_palette.py` sobre las tarjetas, `#17191E`:

| Token | Valor | Uso | Contraste |
| --- | --- | --- | --- |
| `--bg` | `#0E0F12` | Fondo, con una retícula de puntos muy tenue | |
| `--rail` | `#121418` | Columna del riel | |
| `--surface` | `#17191E` | Panel y tarjetas | |
| `--raised` | `#1F2228` | Campos, perillas y tooltip | |
| `--ink` | `#ECEDEF` | Texto y curva | 15.01 a 1 |
| `--ink-soft` | `#9BA1AB` | Etiquetas, ejes y fórmulas de las gráficas | 6.77 a 1 |
| `--accent` | `#8EA4D2` | Intervalo, pieza de probabilidad, ítem activo y fórmulas de los estadísticos | 7.03 a 1 |
| `--warm` | `#C9A66B` | Percentil | |
| `--alert-ink` | `#E07A6E` | Mensaje de error | |

Nada luminoso: sin neón y sin cian. El texto sobre la pieza de probabilidad es `--bg` sobre `--accent`.

Tipografía: Switzer desde la API de Fontshare, pesos 400 y 600, escala 13, 15, 18, 24 y 40 px, números tabulares. Nunca archivos de fuente en el repo, por la licencia FFL.

Gráficas: Recharts dentro de su tarjeta. La curva es una línea `--ink` de 1.5 px sobre un área muy suave. El intervalo se sombrea con `--accent` y el percentil se marca con `--warm`. Las guías son líneas punteadas en `--ink-soft`.

Fórmulas: LaTeX dibujado con KaTeX, ver el ADR 0014. Se copian de `docs/distribuciones.md`. La acumulada muestra su definición, $F(x) = P(X \le x)$, porque su fórmula no está documentada.

Campos: de texto con teclado numérico. Solo aceptan dígitos y un punto. El signo menos solo se acepta si el esquema no da mínimo, y α solo acepta enteros. Los rangos, como α ≤ 700, siguen con el mensaje del esquema.

Perillas: planas, con un aro fino y una marca `--accent`. Cada parámetro es una fila hundida con su perilla y su campo. Sin sombra, sin relieve y sin LED.

Espaciado en múltiplos de 4. Íconos: solo la silueta SVG de cada curva en el riel.

## Layout

```text
┌──┬──────────────┐ ┌ Densidad  f(x) = … ─────────────────────┐
│▁▔│ Normal        │ │                                         │
│◉═╡ μ ◯ [0]       │ │             curva                       │
│╲_│ σ ◯ [1]       │ │                         ┌ P(-1<X<1) ───┐│
│╱╲│ Intervalo     │ └─────────────────────────┤ 0.6827       ├┘
│  │ Percentil     │ ┌ Acumulada  F(x) = P(X ≤ x) ────────────┐
│  │               │ │                                         │
└──┴──────────────┘ └─────────────────────────────────────────┘
                     ┌ Media  μ ┐ ┌ Varianza  σ² ┐ ┌ Desv. √Var ┐
                     │ 0        │ │ 1            │ │ 1          │
```

- Escritorio, 1280 px o más: el panel fijo a la izquierda, con el alto de la ventana. El tablero ocupa el resto.
- Tableta, de 768 a 1279 px: el panel arriba, con el riel como fila de pestañas. Debajo, el tablero.
- Móvil, menos de 768 px: el riel va como barra inferior. Orden: panel, densidad con la pieza del intervalo dentro, acumulada y estadísticos.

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
| Intervalo y percentil en gráfica | Un segundo `Area` recortado al intervalo y `ReferenceLine` de Recharts | SVG propio |
| Perilla | Draggable de GSAP con `snap` en α | Cálculo propio de ángulos |
| Transformación de la curva | Un tween de un progreso de 0 a 1 que mezcla la serie vieja con la nueva | Librería de interpolación |
| Formato | `Intl.NumberFormat("es-MX", { maximumFractionDigits: 4 })` | Librería de formato |
| Fondo | Color sólido y una retícula de puntos con `radial-gradient` | Imágenes de fondo |
| Fórmulas | KaTeX cargado aparte con `import()` | MathML escrito a mano |
| Entradas válidas | `sanitize` filtra cada tecla con dos reglas que salen del esquema | Máscaras de entrada de una librería |

Atajo con límite conocido: el front importa `distributions[id].paramsSchema` desde `@calc/distributions`. El esquema vive en el mismo archivo que las fórmulas, así que su código entra al bundle aunque el front nunca lo llame. Se mide en el paso de rendimiento. Si pesa, se pide a los equipos separar el esquema en su propio archivo.

Carpetas en `apps/web/src`, una por tema y archivos de menos de 300 líneas:

```text
main.tsx            arranque, QueryClient y z.config
App.tsx             layout y ruta actual
api.ts              cliente hc y useEvaluate
format.ts           formato de números y etiqueta del intervalo
motion.ts           gsap.defaults y matchMedia
styles/tokens.css   variables
formula/Formula.tsx y formulas.ts
rail/Rail.tsx
knob/Knob.tsx
params/ParamsPanel.tsx y sanitize.ts
screens/PdfScreen.tsx y CdfScreen.tsx
readings/Readings.tsx y Probability.tsx
status/StatusLed.tsx
```

## Movimiento

La curva pasa de su forma vieja a la nueva en 0.6 s con `power3.out`, y los estadísticos cuentan hasta su valor nuevo. Mientras se arrastra una perilla, los dos cambian directo.

Al cambiar de distribución, la pestaña del riel se desliza al ítem nuevo en 0.55 s y su círculo se encoge al 40% en el camino. La curva nueva no se transforma desde la anterior: se dibuja de izquierda a derecha en 0.9 s con un recorte `clip-path`, que no hace renderizar a Recharts en cada cuadro. Mientras llega, no se muestran los números de la distribución anterior. El contenido del panel, los encabezados de las tarjetas y los estadísticos entran en cascada. Suena un "toc" de 90 ms, sintetizado con Web Audio, sin archivos de sonido. Al cargar la página nada entra animado, para que el título se vea de inmediato.

Con movimiento reducido, nada se anima. El sonido sí suena, porque no es movimiento.

Gráficas suaves: curvas `monotoneX` salvo en la uniforme, que conserva sus escalones, trazo de 2 px con puntas redondas y rellenos que se desvanecen hacia abajo.

Estadísticos: cada tarjeta dibuja su número sobre la curva. La media es una línea en μ, la varianza un cuadrado de lado σ, porque su área es σ², y la desviación estándar la banda de μ − σ a μ + σ.

No hay encendido al cargar, línea de escaneo, rebotes ni inercia. El estado no se ve: se anuncia a los lectores de pantalla. Un error se muestra dentro del área de la gráfica, con el botón "Reintentar".

## Estado real de la API

- Las cuatro distribuciones ya devuelven sus valores en `main`.
- Ninguna distribución tiene `quantile`. El percentil responde 400 hasta que los equipos lo agreguen. El control se prueba con respuestas simuladas.

## Por confirmar

- Plataforma de despliegue: Render, Railway o Fly.io, y si soporta Node 26 y pnpm 12.
