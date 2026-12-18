# Plan de implementación del front

> Para quien lo ejecute: usa superpowers:executing-plans. Cada paso usa casillas `- [ ]`.

**Meta:** crear `apps/web`, la calculadora como instrumento de laboratorio, y servirla desde la API.

**Arquitectura:** una sola pantalla de React. La ruta sale de `location.pathname`. Los datos llegan con el cliente `hc<AppType>` y TanStack Query. El formulario valida con el `paramsSchema` de cada distribución. Las gráficas son Recharts y el movimiento es GSAP.

**Stack:** Vite, React, TypeScript 7, Recharts, TanStack Query, React Hook Form con `@hookform/resolvers`, GSAP con `@gsap/react`, Vitest con jsdom y Testing Library.

**Diseño:** `docs/diseno-web.md`. Léelo antes de cada tarea.

## Restricciones globales

- Identificadores y rutas en inglés. Todo texto visible en español.
- Commits `feat(web): <qué cambia>` en infinitivo. Un commit por tarea. `pnpm check` antes de cada commit.
- Nunca `--no-verify` ni `--force`. Sin push ni PR sin permiso.
- No tocar `packages/distributions/src/<distribución>`. No editar ADR existentes.
- Versiones exactas en `package.json`, sin `^`, igual que `apps/api`. Cada versión con al menos 14 días publicada.
- Nunca archivos `.woff2`, `.ttf` ni `.otf` en el repo. Switzer llega desde `https://api.fontshare.com/v2/css?f[]=switzer@400,600&display=swap`.
- Solo pesos 400 y 600. Escala 13, 15, 18, 24 y 40 px. Espaciado 4, 8, 12, 16, 24, 32 y 48 px.
- Sin librería de íconos, sin router, sin store global.
- El front no llama fórmulas. Solo usa `paramsSchema` y tipos.
- Archivos de menos de 300 líneas.

## Foco de revisión

1. Valores a medio escribir como `-`, `1.` o vacío: no rompen ni se envían. El campo muestra el mensaje del esquema hasta que es válido. Prueba en la tarea 6.
2. Cambiar de distribución con una petición en vuelo: la respuesta vieja no se pinta en la nueva. La clave de la consulta incluye el id. Prueba en la tarea 6.
3. API caída o error 500: LED rojo, botón "Reintentar" y la curva anterior se queda. Prueba en la tarea 9.
4. La perilla de α no baja de 1 ni pasa de 700, ni con arrastre ni con teclado. Prueba en la tarea 5.
5. Valores grandes, como σ = 1000000 o α = 700: las marcas del eje y las lecturas no se enciman ni desbordan. Revisión con captura en la tarea 11.

---

### Tarea 1: ADR 0012

**Archivos:**
- Crear: `docs/adr/0012-movimiento-y-fuente-del-front.md`
- Modificar: `docs/adr/README.md`, agregar la fila del 0012

- [ ] **Paso 1:** medir el peso de GSAP. En el scratchpad, instala `gsap` y empaqueta `import { gsap } from "gsap"; import { Flip } from "gsap/Flip"; import { Draggable } from "gsap/Draggable"; import { InertiaPlugin } from "gsap/InertiaPlugin";` con minificado. Mide con `gzip -c | wc -c`. Anota el número.
- [ ] **Paso 2:** escribir el ADR en estado Propuesta, con el formato del 0011: Contexto, Opciones en tabla, Qué dicen los datos, Decisión, Consecuencias y Relacionadas. Dos decisiones: GSAP con Flip, Draggable e Inertia contra solo CSS, y Switzer desde la API de Fontshare contra archivos en el repo o una fuente del sistema. Razón de la fuente: la licencia FFL prohíbe subir los archivos a un repo público. Consecuencia mala: una petición a un servidor externo.
- [ ] **Paso 3:** `pnpm check` y commit `docs(docs): proponer el ADR 0012 de movimiento y fuente del front`.

### Tarea 2: esqueleto de `apps/web`

**Archivos:**
- Crear: `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/vite.config.ts`, `apps/web/index.html`, `apps/web/src/main.tsx`, `apps/web/src/App.tsx`, `apps/web/src/App.test.tsx`
- Modificar: `pnpm-lock.yaml`

**Interfaces:**
- Produce: `package.json` con nombre `@calc/web` y los scripts `dev`, `build`, `typecheck` y `test`.

- [ ] **Paso 1:** escribir `App.test.tsx`: `render(<App />)` y espera un elemento con `lang` heredado y el texto "Normal". Falla porque no existe `App`.
- [ ] **Paso 2:** crear el paquete:
  - Dependencias: `react`, `react-dom`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `recharts`, `hono`, `zod` 4.6.7 igual que la API, `@calc/core` y `@calc/distributions` como `workspace:*`.
  - De desarrollo: `@calc/api` como `workspace:*` solo por el tipo, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `jsdom` y `@testing-library/react`.
  - `tsconfig.json` extiende la base y cambia `module` a `ESNext`, `moduleResolution` a `Bundler`, `jsx` a `react-jsx`, `lib` a `["ES2023", "DOM"]`, `types` a `["vite/client"]` y `allowImportingTsExtensions` a `true`.
  - `vite.config.ts`: plugin de React, `server.proxy` de `/api` a `http://localhost:3000` y `test.environment` en `jsdom`.
  - `index.html` con `lang="es"`.
- [ ] **Paso 3:** `main.tsx` llama a `z.config(z.locales.es())`, crea el `QueryClient` y monta `App`. `App` solo muestra "Normal".
- [ ] **Paso 4:** `pnpm install`, `pnpm check` y `pnpm build` en verde. La prueba pasa.
- [ ] **Paso 5:** commit `feat(web): crear el esqueleto del front con Vite y React`.

### Tarea 3: tokens, fuente y fondo

**Archivos:**
- Crear: `apps/web/src/styles/tokens.css`, `apps/web/src/styles/base.css`, `apps/web/src/background/StaticGradient.tsx`
- Modificar: `apps/web/index.html`, `apps/web/src/main.tsx`

- [ ] **Paso 0:** pedir a Jesús que confirme la licencia del código de feralui. Sin respuesta, no se committea `StaticGradient.tsx`.
- [ ] **Paso 1:** `tokens.css` con los colores de la tabla de `docs/diseno-web.md`, la escala de tipo, el espaciado, los radios y las dos sombras del relieve.
- [ ] **Paso 2:** en `index.html`, los dos `preconnect` y la hoja de Fontshare. En `base.css`, una familia de respaldo `@font-face` local de Arial con `size-adjust` para Switzer, `font-variant-numeric: tabular-nums` en los números y el anillo de foco.
- [ ] **Paso 3:** copiar `Untitled blend(1).tsx` a `StaticGradient.tsx`. Cambiar el contenedor a `position: fixed`, `inset: 0` y `z-index: -1`. Quitar `role="img"` y `aria-label`, poner `aria-hidden="true"`. Biome y typecheck sin desactivar reglas.
- [ ] **Paso 4:** en el navegador, `document.fonts.check("600 24px Switzer")` da `true`. Captura del fondo.
- [ ] **Paso 5:** commit `feat(web): agregar los tokens, la fuente y el fondo`.

### Tarea 4: cuerpo del instrumento y riel con navegación

**Archivos:**
- Crear: `apps/web/src/route.ts`, `apps/web/src/route.test.ts`, `apps/web/src/rail/Rail.tsx`, `apps/web/src/rail/silhouettes.tsx`, `apps/web/src/rail/rail.css`, `apps/web/src/instrument.css`
- Modificar: `apps/web/src/App.tsx`

**Interfaces:**
- Produce: `useDistributionId(): [DistributionId, (id: DistributionId) => void]` en `route.ts`. Lee `location.pathname`, escucha `popstate` y navega con `history.pushState`.
- Produce: `<Rail current={id} onSelect={(id) => void} />`.

- [ ] **Paso 1:** pruebas en `route.test.ts`:
  - `/gamma` da `"gamma"`.
  - `/foo` y `/` dan `"normal"` y llaman `history.replaceState` con `/normal`.
  - Cambiar a `"uniform"` deja `location.pathname` en `/uniform`.
  - Un `popstate` con `/exponential` actualiza el id.
- [ ] **Paso 2:** comprobar que fallan.
- [ ] **Paso 3:** implementar `useDistributionId` con `useSyncExternalStore` sobre `popstate`. Valida con `distributionIdSchema.safeParse`.
- [ ] **Paso 4:** `Rail`: una `nav` con cuatro enlaces `<a href="/normal">`. Cada uno lleva la silueta SVG, `aria-label` con el nombre y `aria-current="page"` en el activo. El clic llama a `preventDefault` y `onSelect`. Las flechas arriba y abajo mueven el foco y la selección. El nombre aparece en un panel flotante al pasar el cursor o enfocar. El activo se une al cuerpo con radio invertido, hecho con dos pseudoelementos y `radial-gradient`.
- [ ] **Paso 5:** las siluetas son trazos SVG fijos: escalón, campana, caída y curva sesgada. No usan datos de la API.
- [ ] **Paso 6:** pruebas en verde, captura y commit `feat(web): agregar el cuerpo del instrumento y el riel con navegación`.

### Tarea 5: perilla

**Archivos:**
- Crear: `apps/web/src/knob/Knob.tsx`, `apps/web/src/knob/knob.css`, `apps/web/src/knob/Knob.test.tsx`

**Interfaces:**
- Produce:

```ts
type KnobProps = {
  label: string;          // title del JSON Schema, por ejemplo "α (forma)"
  value: number;
  onChange: (value: number, dragging: boolean) => void;
  step: number;           // 0.1 en continuos, 1 en α
  min?: number;           // solo α: 1
  max?: number;           // solo α: 700
};
```

- [ ] **Paso 1:** pruebas en `Knob.test.tsx`:
  - El elemento tiene `role="slider"` y su `aria-valuenow` es igual a `value`.
  - Flecha arriba con valor 1 y paso 0.1 llama `onChange(1.1, false)`.
  - Shift más flecha arriba llama `onChange(1.01, false)`.
  - Con paso 1, mínimo 1 y máximo 700: flecha abajo en 1 se queda en 1, y flecha arriba en 700 se queda en 700.
  - Inicio y Fin solo funcionan si hay mínimo y máximo.
  - Sin mínimo, flecha abajo en -5 da -5.1. No hay tope.
- [ ] **Paso 2:** comprobar que fallan.
- [ ] **Paso 3:** implementar. El valor se redondea al paso para evitar `1.1000000000000001`. El arrastre usa Draggable con `type: "rotation"` e `inertia: true`. Cada 36 grados de giro acumulado es un paso. α usa `snap` cada 36 grados. El arrastre llama a `onChange` con `dragging` en `true`, y al soltar llama otra vez con `false`. La rueda del mouse suma o resta un paso.
- [ ] **Paso 4:** pruebas en verde y commit `feat(web): agregar la perilla con teclado, arrastre y muescas`.

### Tarea 6: formulario de parámetros y consulta

**Archivos:**
- Crear: `apps/web/src/api.ts`, `apps/web/src/api.test.ts`, `apps/web/src/params/ParamsPanel.tsx`, `apps/web/src/params/ParamsPanel.test.tsx`

**Interfaces:**
- Produce en `api.ts`:
  - `client = hc<AppType>("/")`
  - `useDistributions(): UseQueryResult<DistributionInfo[]>`
  - `useEvaluate(id: DistributionId, body: EvaluateBody | null, dragging: boolean): UseQueryResult<EvaluateResponse, ApiError>`. Con `body` nulo no pide. Espera 120 ms sin cambios. Usa `placeholderData: keepPreviousData`. La clave es `["evaluate", id, body]`.
  - `class ApiError extends Error { status: number; details: { field: string; message: string }[] }`
  - `fieldErrors(details): Record<string, string>`. Quita el prefijo `params.`, así `params.alpha` queda como `alpha`.
- Produce: `<ParamsPanel info={DistributionInfo} serverErrors={Record<string, string>} onValid={(params: Record<string, number>, dragging: boolean) => void} />`

- [ ] **Paso 1:** pruebas en `api.test.ts`. `fieldErrors([{ field: "params.alpha", message: "m" }])` da `{ alpha: "m" }`. Un detalle sin campo se ignora.
- [ ] **Paso 2:** pruebas en `ParamsPanel.test.tsx`, con `fetch` simulado por `vi.fn`:
  - Escribir `-1` en σ muestra el mensaje del esquema y `fetch` no se llama. Es la prueba que pide `docs/arquitectura.md`.
  - Escribir `-` o dejar vacío no llama a `onValid`.
  - En la uniforme, subir `a` hasta `b` muestra "b debe ser mayor que a" bajo `a`, que fue el campo que se movió.
  - `serverErrors={{ alpha: "m" }}` muestra "m" bajo α.
  - Cada etiqueta viene del `title` de `info.parameters`.
- [ ] **Paso 3:** comprobar que fallan.
- [ ] **Paso 4:** implementar. Usa `useForm` con `zodResolver(distributions[info.id].paramsSchema)` y `mode: "onChange"`. Cada parámetro lleva su `Knob` y un `<input type="number">` ligado al mismo campo. Los esquemas no traen `default`, así que los valores iniciales van en una constante `INITIAL_PARAMS` en `ParamsPanel.tsx`. Propuesta Por confirmar con Jesús: normal μ 0 y σ 1, uniforme a 0 y b 1, exponencial λ 1, gamma α 2 y θ 1. Agrega un comentario `shortcut:` sobre el import del esquema, según `docs/diseno-web.md`.
- [ ] **Paso 5:** prueba del foco de revisión 2. Con la normal pidiendo, cambiar a la gamma no muestra la respuesta de la normal.
- [ ] **Paso 6:** pruebas en verde y commit `feat(web): validar los parámetros con el esquema de cada distribución`.

### Tarea 7: pantallas de la PDF y la CDF

**Archivos:**
- Crear: `apps/web/src/screens/PdfScreen.tsx`, `apps/web/src/screens/CdfScreen.tsx`, `apps/web/src/screens/screen.css`, `apps/web/src/screens/summary.ts`, `apps/web/src/screens/summary.test.ts`

**Interfaces:**
- Produce: `<PdfScreen data={Point[]} interval?={{ from?: number; to?: number }} probability?={number} percentileValue?={number} summary={string} />`. `CdfScreen` usa las mismas props.
- Produce: `summary(name: string, kind: "densidad" | "acumulada", params: Record<string, number>, range: { from: number; to: number }): string`

- [ ] **Paso 0:** invocar la skill `dataviz` antes de la primera gráfica.
- [ ] **Paso 1:** prueba de `summary`. Para la normal con μ = 0 y σ = 1 en [−4, 4] da "Densidad normal con μ 0 y σ 1, de −4 a 4".
- [ ] **Paso 2:** comprobar que falla, implementar y comprobar que pasa.
- [ ] **Paso 3:** `PdfScreen`: `AreaChart` con `syncId="dist"`, `isAnimationActive={false}`, relleno `--trace` a 0.15, trazo de 2 px y solo líneas horizontales en la rejilla. Intervalo con `ReferenceArea` a 0.35 y etiqueta directa. Percentil con `ReferenceLine` vertical. El tooltip muestra x, f(x) y F(x) con 4 decimales.
- [ ] **Paso 4:** `CdfScreen`: `LineChart` sin relleno, eje y de 0 a 1. Con intervalo, dos `ReferenceLine` horizontales en F(x₁) y F(x₂) y un corchete vertical con `ReferenceArea` angosto. Los valores salen de la serie. Con percentil, línea horizontal en p y vertical en el x del percentil.
- [ ] **Paso 5:** alto reservado con CSS en proporción 3 a 2. Resumen en un elemento oculto a la vista y leído por lectores de pantalla.
- [ ] **Paso 6:** captura con la gamma. Commit `feat(web): agregar las pantallas de la PDF y la CDF`.

### Tarea 8: lecturas, intervalo y percentil

**Archivos:**
- Crear: `apps/web/src/format.ts`, `apps/web/src/format.test.ts`, `apps/web/src/readings/Readings.tsx`, `apps/web/src/params/IntervalFields.tsx`, `apps/web/src/params/PercentileField.tsx`, `apps/web/src/params/extras.test.tsx`

**Interfaces:**
- Produce: `formatNumber(n: number): string` y `intervalLabel(from?: number, to?: number): string`
- Produce: `<Readings stats={Stats} dragging={boolean} />`
- Produce: `<IntervalFields onChange={(i: { from?: number; to?: number } | undefined) => void} />` y `<PercentileField onChange={(p: number | undefined) => void} />`
- Produce: `hasPercentile(id: DistributionId): boolean`. Es verdadero solo en `normal` y `exponential`, según el ADR 0011.

- [ ] **Paso 1:** pruebas en `format.test.ts`:
  - `formatNumber(0.68268949)` da `"0.6827"`.
  - `formatNumber(2)` da `"2"`.
  - `intervalLabel(1, undefined)` da `"P(X > 1)"`.
  - `intervalLabel(undefined, 2)` da `"P(X < 2)"`.
  - `intervalLabel(1, 2)` da `"P(1 < X < 2)"`.
- [ ] **Paso 2:** pruebas en `extras.test.tsx`:
  - "desde" 2 y "hasta" 1 muestra un mensaje y `onChange` no recibe el intervalo.
  - `hasPercentile("uniform")` y `hasPercentile("gamma")` dan `false`.
  - Al renderizar `App` en `/gamma` no aparece el campo del percentil.
- [ ] **Paso 3:** comprobar que fallan, implementar y comprobar que pasan.
- [ ] **Paso 4:** el percentil acepta valores mayores que 0 y menores que 100, sin los extremos. Las lecturas van en una línea, etiqueta de 13 px y valor de 24 px. Sin cards.
- [ ] **Paso 5:** commit `feat(web): agregar las lecturas, el intervalo y el percentil`.

### Tarea 9: estados de carga y error

**Archivos:**
- Crear: `apps/web/src/status/StatusLed.tsx`, `apps/web/src/status/status.css`, `apps/web/src/status/states.test.tsx`
- Modificar: `apps/web/src/App.tsx`

**Interfaces:**
- Produce: `<StatusLed state={"ready" | "loading" | "error"} />`. Muestra el texto "Listo", "Calculando" o "Error" dentro de una región `aria-live="polite"`.

- [ ] **Paso 1:** pruebas en `states.test.tsx`, con `fetch` simulado:
  - Mientras la petición está pendiente, el texto es "Calculando" y la curva anterior sigue montada.
  - Un 500 muestra "Error", un mensaje dentro de la pantalla y el botón "Reintentar". Al pulsarlo se vuelve a pedir.
  - Un 400 con `details` coloca cada mensaje en su campo.
- [ ] **Paso 2:** comprobar que fallan, implementar y comprobar que pasan.
- [ ] **Paso 3:** commit `feat(web): mostrar los estados de carga y error`.

### Tarea 10: movimiento

**Archivos:**
- Crear: `apps/web/src/motion.ts`, `apps/web/src/screens/useMorph.ts`, `apps/web/src/screens/useMorph.test.ts`
- Modificar: `App.tsx`, `Rail.tsx`, `Knob.tsx`, `Readings.tsx`, `PdfScreen.tsx`, `CdfScreen.tsx` y `StatusLed.tsx`

**Interfaces:**
- Produce: `motion.ts` registra Flip, Draggable e InertiaPlugin, fija `gsap.defaults({ ease: "power3.out", duration: 0.45 })` y exporta `DUR = { short: 0.2, medium: 0.45, long: 0.9 }`, `STAGGER = 0.04` y `BOUNCE = "elastic.out(1, 0.6)"`.
- Produce: `useMorph(data: Point[], animate: boolean): Point[]`

- [ ] **Paso 0:** invocar `gsap-skills:gsap-core`, `gsap-react`, `gsap-timeline` y `gsap-plugins`. Leer `references/movimiento-gsap.md` de `diseno-con-identidad`.
- [ ] **Paso 1:** prueba de `useMorph`. Con `animate` en `false` devuelve la serie nueva tal cual. Con series de distinta longitud también devuelve la nueva sin mezclar.
- [ ] **Paso 2:** comprobar que falla e implementar. Un tween de un progreso de 0 a 1 en 0.45 s mezcla `x`, `pdf` y `cdf` punto por punto. Si llega otra serie a la mitad, se corta y se parte de la forma actual.
- [ ] **Paso 3:** encendido con `useGSAP`, en menos de 1.2 s:
  - El cuerpo sube 12 px y aparece.
  - El LED parpadea dos veces.
  - Una línea de escaneo cruza cada pantalla.
  - El trazo se dibuja con `stroke-dashoffset`.
  - Las lecturas cuentan desde 0.
- [ ] **Paso 4:**
  - Flip en el riel.
  - Rebote de la perilla al soltar.
  - Botones que se hunden 1 px.
  - Bisel que se ilumina al enfocar.
  - LED que pulsa con `yoyo` y tiembla una vez si hay error.
  - Lecturas que cuentan en 0.45 s solo si no se arrastra.
- [ ] **Paso 5:** todo dentro de `gsap.matchMedia()`. Con `prefers-reduced-motion: reduce` no hay encendido, rebote, inercia ni transformación.
- [ ] **Paso 6:** medir un cuadro de la transformación con la CPU 4 veces más lenta. Si pasa de 16 ms, bajar a 120 puntos durante la transición. Reportar el número. Invocar `gsap-skills:gsap-performance`.
- [ ] **Paso 7:** commit `feat(web): agregar el movimiento con GSAP`.

### Tarea 11: móvil y tableta

**Archivos:**
- Modificar: `instrument.css`, `rail.css` y `knob.css`

- [ ] **Paso 1:**
  - De 768 a 1279 px, las perillas van en una fila arriba de las pantallas.
  - Bajo 768 px, el riel va como barra inferior y el orden es: nombre y LED, PDF, lecturas, perillas, CDF, intervalo y percentil.
  - Las perillas miden 56 px o más.
  - Los objetivos táctiles miden 44 px o más.
- [ ] **Paso 2:** capturas a 360, 800 y 1440 px. Sin scroll horizontal a 360 px. Revisar el foco de revisión 5 con α = 700.
- [ ] **Paso 3:** commit `feat(web): adaptar el instrumento a móvil y tableta`.

### Tarea 12: accesibilidad y rendimiento

- [ ] **Paso 1:** recorrer toda la página solo con teclado. Medir el contraste de los ejes sobre `--screen`.
- [ ] **Paso 2:** correr Lighthouse en modo móvil sobre `vite preview`. Anotar LCP, CLS, INP, JS inicial con gzip y el tiempo desde soltar la perilla hasta ver la curva. Medir cuánto pesan las fórmulas que entran por el atajo del esquema.
- [ ] **Paso 3:** un commit por arreglo, con el formato `fix(web): <qué corrige>`.

### Tarea 13: la API sirve el front

**Archivos:**
- Crear: `apps/api/src/web.mjs`, `apps/api/src/web.test.mjs`, `docs/despliegue.md`
- Modificar: `apps/api/src/main.mjs` y el `package.json` raíz

**Interfaces:**
- Produce: `serveWeb(app, root: string): void`. Agrega `serveStatic({ root })` y, después, una regla que devuelve `index.html` para cualquier GET que no empiece con `/api`, `/docs`, `/openapi.json` ni `/health`.

- [ ] **Paso 1:** prueba con una carpeta temporal que tenga un `index.html`. `/normal` devuelve ese HTML y `/api/v1/distributions` sigue devolviendo JSON con 4 elementos.
- [ ] **Paso 2:** comprobar que falla, implementar y comprobar que pasa.
- [ ] **Paso 3:** `main.mjs` llama a `serveWeb` cuando `NODE_ENV` es `production`. El `package.json` raíz agrega `"start": "NODE_ENV=production node apps/api/src/main.mjs"`. `PORT` no cambia.
- [ ] **Paso 4:** `docs/despliegue.md` con los pasos. La plataforma queda Por confirmar. Antes de recomendar una, revisar en su documentación si soporta Node 26 y pnpm 12.
- [ ] **Paso 5:** commit `feat(api): servir el front compilado`.

### Tarea 14: crítica final

- [ ] **Paso 1:** rúbrica de `diseno-con-identidad` y checklist de `guia-diseno-apps`.
- [ ] **Paso 2:** `npx impeccable detect --list-rules` y después `npx impeccable detect http://localhost:5173`. Reportar sin cambiar lo que el prompt pide a propósito: vidrio del riel, gradiente y relieve.
- [ ] **Paso 3:** `design:design-critique` y `design:accessibility-review`.
- [ ] **Paso 4:** grabar un video del movimiento y pasarlo al agente `impeccable:impeccable-motion-reviewer`.
- [ ] **Paso 5:** un commit por arreglo. Cerrar con `kit-codigo:cerrar-tarea`.
