# Guía para contribuir
Esta guía explica cómo trabajar en distribution-calculator: cómo instalar el proyecto, dónde escribe cada quien y cómo entra un cambio a `main`. Está escrita para los cuatro equipos y el comité de integración. Si solo quieres conocer el proyecto, empieza por el [README](README.md).

No enseña Git ni TypeScript. Los términos propios de este flujo de trabajo, como squash o lockfile, están en el [glosario](#14-glosario).

Esta guía describe el repositorio ya configurado. Mientras el comité termina esa configuración, faltan los archivos de configuración y las carpetas `apps` y `packages`.

Si quieres entender por qué el proyecto está armado así, lee [docs/arquitectura.md](docs/arquitectura.md) y las decisiones en [docs/adr](docs/adr/README.md).

## Contenido

- [Guía para contribuir](#guía-para-contribuir)
  - [Contenido](#contenido)
  - [1. Antes de empezar](#1-antes-de-empezar)
  - [2. Requisitos](#2-requisitos)
    - [Windows](#windows)
  - [3. Instalación](#3-instalación)
  - [4. Comandos](#4-comandos)
  - [5. Mapa de carpetas y dueños](#5-mapa-de-carpetas-y-dueños)
    - [Lo que tu equipo no toca](#lo-que-tu-equipo-no-toca)
  - [6. Flujo de trabajo de un equipo](#6-flujo-de-trabajo-de-un-equipo)
  - [7. Ramas](#7-ramas)
  - [8. Commits](#8-commits)
  - [9. Hooks](#9-hooks)
  - [10. Pull requests y revisión](#10-pull-requests-y-revisión)
    - [Abrir el pull request](#abrir-el-pull-request)
    - [Quién revisa](#quién-revisa)
    - [Cómo revisar](#cómo-revisar)
    - [Debes poder explicar tu código](#debes-poder-explicar-tu-código)
    - [Integrar](#integrar)
    - [Ajustes de GitHub que debe dejar el comité](#ajustes-de-github-que-debe-dejar-el-comité)
  - [11. Definición de terminado](#11-definición-de-terminado)
  - [12. A quién preguntar y dónde](#12-a-quién-preguntar-y-dónde)
  - [13. Errores comunes](#13-errores-comunes)
  - [14. Glosario](#14-glosario)

## 1. Antes de empezar

El trabajo tiene una puerta dura: ningún equipo empieza sus fórmulas hasta que el comité deja `main` con CI en verde. CI es la revisión automática que GitHub corre en cada pull request. Antes de eso, el comité deja listos la configuración, las carpetas, las reglas de GitHub de la sección 10 y la dependencia que necesita el equipo Normal.

Cuando el comité termine, tu carpeta ya traerá un archivo `<id>.ts` con parámetros, media y varianza reales. La densidad y la función acumulada devolverán 0 hasta que tu equipo las escriba. El archivo `<id>.test.ts` no existe todavía. Tu equipo lo crea y es lo primero que escribe.

## 2. Requisitos

Usa exactamente estas versiones. Versiones distintas cambian el lockfile y rompen la instalación de los demás.

| Herramienta | Versión | Cómo comprobarla |
|---|---|---|
| Node.js | 26 LTS | `node --version` |
| pnpm | 12.26.0 | `pnpm --version` |
| Git | Una versión estable reciente | `git --version` |

Instala pnpm con npm, que ya viene con Node:

```bash
npm install --global pnpm@12.26.0
```

No uses `corepack enable`. Instalar pnpm con npm, como se indica arriba, deja a todos con la misma versión sin depender de Corepack.

El editor recomendado es VS Code con la extensión oficial de Biome. Así el formato se aplica al guardar y coincide con el de CI.

### Windows

- **Terminal.** Funcionan PowerShell y Git Bash. Si `pnpm` no se reconoce después de instalarlo, cierra y abre la terminal.
- **Fin de línea.** El archivo `.gitattributes` obliga a usar LF. No cambies `core.autocrlf` para "arreglar" diffs. Si ves un archivo entero modificado sin cambios reales, avisa al comité.
- **Hooks.** Lefthook es un solo binario y funciona igual que en Linux. Si los hooks no corren, ejecuta `pnpm exec lefthook install`.

Para profundizar: [instalación de pnpm](https://pnpm.io/installation) y [Lefthook](https://lefthook.dev/).

## 3. Instalación

```bash
git clone https://github.com/Probability-and-distributions/distribution-calculator.git
cd distribution-calculator
pnpm install --frozen-lockfile
pnpm check
```

`--frozen-lockfile` falla si alguien cambió dependencias sin actualizar el lockfile. Es lo que quieres: así todos instalan lo mismo.

Si `pnpm check` termina sin errores, tu entorno está listo.

## 4. Comandos

Todos se corren desde la raíz del repositorio.

| Comando | Qué hace | Cuándo usarlo |
|---|---|---|
| `pnpm dev` | Levanta la API y el front con Vite. La terminal muestra las direcciones | Para ver la calculadora mientras trabajas |
| `pnpm test` | Corre todas las pruebas con Vitest | Antes de abrir un pull request |
| `pnpm --filter @calc/distributions test` | Corre solo las pruebas de las distribuciones | Mientras escribes tus fórmulas |
| `pnpm typecheck` | Revisa los tipos de todo el monorepo | Lo corre el hook antes del push |
| `pnpm check` | Formato, lint, tipos y pruebas | Antes de abrir o actualizar un pull request |
| `pnpm build` | Compila el front para la demo | Lo corre CI. Tú casi nunca lo necesitas |

## 5. Mapa de carpetas y dueños

Cada carpeta tiene un dueño en [.github/CODEOWNERS](.github/CODEOWNERS). Cuando un pull request toca una carpeta, GitHub pide la revisión de su dueño. Con los ajustes de GitHub de la sección 10, esa aprobación es obligatoria para integrar.

| Carpeta | Dueño | Qué contiene |
|---|---|---|
| `packages/core` | Comité | Interfaz `Distribution`, malla de puntos, estadísticas, errores, esquemas del contrato y pruebas comunes |
| `packages/distributions/src/index.ts` | Comité | Registro de las cuatro distribuciones |
| `packages/distributions/src/uniform` | Equipo Uniforme | `uniform.ts` y `uniform.test.ts` |
| `packages/distributions/src/normal` | Equipo Normal | `normal.ts` y `normal.test.ts` |
| `packages/distributions/src/exponential` | Equipo Exponencial | `exponential.ts` y `exponential.test.ts` |
| `packages/distributions/src/gamma` | Equipo Gamma | `gamma.ts` y `gamma.test.ts` |
| `apps/api` | Comité | Rutas HTTP, `/docs` y pruebas de contrato |
| `apps/web` | Comité | Formulario, gráficas y estadísticas |
| Raíz, `.github`, `docs` | Comité | Configuración, CI, documentación y registros de decisiones |

### Lo que tu equipo no toca

- `packages/core`, incluida la interfaz. Si necesitas un cambio, abre un issue de tipo Tarea para el comité.
- `packages/distributions/src/index.ts`. Tu distribución ya está registrada.
- Las carpetas de los otros tres equipos.
- `apps/api` y `apps/web`. Tu distribución aparece en la API y en el front sin que escribas nada ahí.
- Los archivos `package.json`, `biome.json`, `tsconfig.base.json`, `lefthook.yml` y la carpeta `.github`. La dependencia que necesita el equipo Normal la deja instalada el comité. Si necesitas otra, pídela al comité en tu pull request y explica para qué.

Estas reglas existen para que cuatro equipos trabajen en paralelo sin conflictos de merge. Si un equipo toca otra carpeta, CODEOWNERS pide la aprobación de ese otro dueño y el pull request se atasca.

Para profundizar: [estructura de carpetas en docs/arquitectura.md](docs/arquitectura.md#estructura-de-carpetas).

## 6. Flujo de trabajo de un equipo

Tu equipo escribe dos archivos: completa `<id>.ts` con las fórmulas y crea `<id>.test.ts` con sus pruebas. La documentación de tu distribución, con sus fórmulas y convenciones, está en [docs/distribuciones.md](docs/distribuciones.md). Cada equipo la mantiene al día.

1. Actualiza `main` y crea tu rama, por ejemplo `feat/gamma-formulas`.
2. Crea `<id>.test.ts` y escribe primero tus pruebas. Incluye al menos dos valores de referencia de SciPy o de las tablas del profesor, el rechazo de parámetros inválidos y la llamada a `conformance`.
3. Corre `pnpm --filter @calc/distributions test` y comprueba que tus pruebas fallan. Una prueba que nunca falló no demuestra nada.
4. Escribe la densidad, la función acumulada y `defaultRange`, que es el intervalo de x que dibuja la gráfica, hasta que las pruebas pasen.
5. Corre `pnpm check`.
6. Sube tu rama y abre el pull request con la plantilla.

Cada equipo toma una decisión propia y tiene un punto de atención:

| Equipo | Decisión propia | Atención |
|---|---|---|
| Uniforme | `defaultRange` un poco más ancho que [a, b] para que se vean los saltos | `a < b` cruza dos campos. Va en `.refine` con `path: ["b"]` |
| Normal | `defaultRange` de μ − 4σ a μ + 4σ | La función acumulada necesita erf. Usa `@stdlib/math-base-special-erf` 0.2.6, que deja instalado el comité |
| Exponencial | `defaultRange` de 0 a unas 6 medias | λ es la tasa: la media es 1 / λ |
| Gamma | `defaultRange` de 0 a la media más 5 desviaciones | α es entero y θ es la escala, con θ = 1 / λ. α llega a 700 y una suma ingenua pierde precisión desde unos 690, así que se prueba con α 700 contra SciPy |

Los valores de referencia y las tolerancias están en la sección [Pruebas de docs/arquitectura.md](docs/arquitectura.md#pruebas).

Para profundizar: [Vitest](https://vitest.dev/guide/), [fast-check](https://fast-check.dev/docs/introduction/) y [la API básica de Zod](https://zod.dev/api).

## 7. Ramas

Formato: `<tipo>/<área>-<descripción-corta>`, todo en minúsculas y con guiones.

- `<tipo>` es uno de los cinco prefijos de commit: `feat`, `fix`, `docs`, `test` o `refactor`.
- `<área>` es el id de tu distribución, o `core`, `api`, `web`, `docs` o `config`. Usa `config` para cambios de configuración o de CI.

| Bien | Mal | Por qué |
|---|---|---|
| `feat/gamma-formulas` | `gamma` | Sin tipo no se sabe qué cambia |
| `fix/normal-cdf-colas` | `fix/Normal_CDF` | Mayúsculas y guion bajo |
| `test/uniform-referencias` | `pruebas-juan` | El nombre de una persona no describe el cambio |

Nadie sube directo a `main`. Con los ajustes de GitHub de la sección 10, GitHub rechaza ese push, incluso a los administradores.

## 8. Commits

Formato: `<tipo>(<área>): <qué cambia>`. El área es opcional. La descripción va en español y en infinitivo, como agregar, corregir o usar.

```text
feat(gamma): agregar la función acumulada de forma cerrada
fix(normal): usar sigma como desviación, no varianza
test(exponential): agregar valores de referencia de SciPy
docs: aclarar requisitos de Windows
```

Solo valen cinco tipos. El hook `commit-msg` rechaza cualquier otro, pero solo en tu máquina.

| Tipo | Cuándo |
|---|---|
| `feat` | Agregas algo que antes no existía |
| `fix` | Corriges un resultado o un comportamiento incorrecto |
| `test` | Solo agregas o cambias pruebas |
| `refactor` | Cambias el código sin cambiar el resultado |
| `docs` | Solo cambias documentación |

Dentro de tu rama puedes hacer los commits que quieras. Al integrar, todos se vuelven uno solo con el título del pull request, así que lo que importa más es ese título.

Ninguna revisión automática comprueba ese título. Lo comprueban quien revisa y quien integra, con el formato de esta sección.

## 9. Hooks

Los hooks dan aviso temprano en tu máquina. Se pueden saltar con `--no-verify`. CI vuelve a correr las revisiones de código y no se puede saltar, pero no revisa el mensaje de tus commits ni el título del pull request.

| Momento | Qué corre | Te detiene si |
|---|---|---|
| Antes del commit | `biome check --write` sobre los archivos preparados | Queda un error de lint que Biome no arregla solo |
| Al escribir el mensaje | Revisión del formato del mensaje | El mensaje no tiene uno de los cinco prefijos |
| Antes del push | `pnpm typecheck` y `pnpm test` | Falla un tipo o una prueba |
| En el pull request, en CI | `biome ci`, typecheck, pruebas y build del front | Falla cualquiera de los cuatro |

Para profundizar: [Biome](https://biomejs.dev/guides/getting-started/) y la [decisión sobre herramientas de calidad](docs/adr/0008-herramientas-de-calidad.md).

## 10. Pull requests y revisión

### Abrir el pull request

- **Título.** Usa el formato de commit: `feat(gamma): agregar la función acumulada de forma cerrada`. Se integra con squash, así que el título queda como el único commit en `main`.
- **Plantilla.** Llénala completa. Su lista es la definición de terminado.
- **Tamaño.** Un pull request hace una sola cosa. Si el diff incluye algo que el título no dice, sepáralo.
- **Borrador.** Si quieres opiniones antes de terminar, ábrelo como borrador. GitHub no pide revisión a los dueños hasta que lo marques como listo.

### Quién revisa

GitHub exige dos aprobaciones en todos los pull requests, y una de ellas debe ser del dueño de la carpeta. Lo que no puede exigir es de qué equipo sea la segunda. Esa parte es un acuerdo.

| Si tu pull request toca | Lo que exige GitHub | Lo que es acuerdo |
|---|---|---|
| La carpeta de tu distribución | Dos aprobaciones, una del equipo dueño | Que la segunda sea de otro equipo. Quien integra lo comprueba |
| `core`, `api`, `web`, raíz o `docs` | Dos aprobaciones, una de alguien del comité | Nada más |

La revisión de otro equipo existe porque un error de tasa contra escala da números que parecen correctos. Un par de ojos que no escribió las fórmulas los detecta mejor.

### Cómo revisar

- Corre las pruebas del pull request en tu máquina si tocan fórmulas.
- Compara al menos un valor contra SciPy o contra las tablas del profesor.
- Pide cambios con una razón concreta. "Esto no me gusta" no ayuda. "La función acumulada baja entre x = 2 y x = 3" sí.
- Responde en menos de dos días hábiles. Si no puedes, dilo en el pull request para que otra persona lo tome.

### Debes poder explicar tu código

Puedes usar inteligencia artificial, apuntes o ejemplos, pero solo subes código que sabes explicar línea por línea. En la revisión o en clase te pueden preguntar por qué una fórmula está escrita así. Si no puedes explicarla, el pull request no está terminado.

### Integrar

Cuando CI está en verde y están todas las aprobaciones, quien abrió el pull request lo integra con **Squash and merge** y borra la rama. Revisa que el mensaje final del squash conserve el formato de commit.

### Ajustes de GitHub que debe dejar el comité

Esta tabla es para el comité. Sin estos ajustes, las reglas de esta guía no se cumplen solas. La protección de ramas y CODEOWNERS necesitan un repositorio público, como dice la [decisión sobre ramas y revisión](docs/adr/0009-ramas-y-revision.md).

| Ajuste | Para qué |
|---|---|
| Proteger la rama `main` | Nadie sube directo |
| Exigir dos aprobaciones | Todo cambio tiene una segunda mirada |
| `Require review from Code Owners` | La aprobación del dueño de la carpeta es obligatoria |
| Exigir que las revisiones de CI pasen | No se integra con CI en rojo |
| `Do not allow bypassing the above settings` | Las reglas valen también para los administradores |
| Permiso de escritura para cada equipo de CODEOWNERS | Sin él, GitHub no cuenta al dueño |

Para profundizar: [ramas protegidas](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [revisión de pull requests en GitHub](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews) y [CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners).

## 11. Definición de terminado

La lista de terminado está en la [plantilla del pull request](.github/pull_request_template.md). Solo vive ahí, para que no haya dos copias que se separen.

Quien integra revisa que la lista esté completa. GitHub hace cumplir dos puntos: CI en verde y las aprobaciones. Los demás son acuerdos del equipo.

## 12. A quién preguntar y dónde

| Tema | A quién | Dónde |
|---|---|---|
| Duda sobre tu distribución o sus fórmulas | Tu equipo y después tu representante en el comité | Chat de tu equipo |
| Algo que necesitas cambiar fuera de tu carpeta | Comité | Issue de tipo Tarea |
| Un valor que no coincide con SciPy o con las tablas | Quien sea dueño de esa distribución | Issue de tipo Error de cálculo |
| Duda sobre arquitectura, contrato o una decisión | Jesús Morales | Issue de tipo Tarea, o el chat general |
| La instalación no funciona | Tu representante en el comité | Chat general, con el error completo |

**Pendiente:** el comité debe publicar el nombre y el enlace del chat general y de los chats de cada equipo, y quién representa a cada equipo en el comité.

Usa issues para todo lo que alguien más deba recordar o resolver. El chat sirve para dudas rápidas, pero lo que se decide ahí se pierde.

## 13. Errores comunes

- **Confundir tasa con escala.** En este proyecto λ es la tasa de la exponencial y θ es la escala de la gamma. En SciPy la exponencial se escribe con `scale = 1 / lambda` y la gamma con `scale = theta`. Si tu valor parece razonable pero no coincide con SciPy, revisa esto primero.
- **Redondear en la fórmula.** Las fórmulas devuelven el número completo. El redondeo a 4 decimales lo hace el front al mostrar.
- **Una función acumulada negativa por redondeo.** Con algunos parámetros, `1 - suma` da algo como −4e-16. Acótala con `Math.max(0, ...)`. La prueba de propiedades lo detecta.
- **Instalar con `pnpm install` sin `--frozen-lockfile` y subir el lockfile cambiado.** Si el lockfile aparece en tu diff y no agregaste dependencias, descarta ese cambio.

## 14. Glosario

| Término | Qué es |
|---|---|
| Pull request | Solicitud para integrar tu rama a `main`. Otras personas revisan tus cambios antes |
| CI | La revisión automática que GitHub corre en cada pull request |
| Hook | Programa que Git corre solo en un momento fijo, como antes de un commit |
| Lockfile | El archivo `pnpm-lock.yaml`. Fija la versión exacta de cada dependencia |
| Squash | Integrar todos los commits de una rama como un solo commit |
| Diff | La lista de líneas que cambian entre dos versiones |
| Front | La interfaz web, que vive en `apps/web` |
| Lint | Revisión automática que detecta errores y malas prácticas sin ejecutar el código |
| `defaultRange` | El intervalo de x que dibuja la gráfica de una distribución |
| `conformance` | La función de `core` que comprueba las reglas comunes que toda distribución debe cumplir |
| Densidad y función acumulada | En el código se llaman `pdf` y `cdf`. En esta guía se escriben con su nombre completo |