# ADR 0012. Movimiento del front con GSAP

- **Estado:** Propuesta
- **Propuesta:** 14 de diciembre de 2026
- **Aceptada:** Pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

El front usa perillas para los parámetros. El diseño está en [docs/diseno-web.md](../diseno-web.md). Hay dos movimientos: la perilla se gira arrastrando, y la de alpha encaja en cada muesca. La curva y las lecturas pasan de su valor viejo al nuevo. En la revisión del diseño del 14 de diciembre de 2026 se descartaron la inercia, los rebotes, el encendido y la animación del riel.

El [ADR 0005](0005-front-react.md) fija React, Recharts, React Hook Form y TanStack Query. No dice nada del movimiento.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Solo CSS, con `transition` y `@keyframes` | Descartada | No cuesta peso. No da el giro por arrastre ni el encaje en muescas, y no puede interpolar los 200 puntos de la serie. Habría que escribir a mano el arrastre y la interpolación. |
| GSAP con el plugin Draggable | Elegida | Draggable con `type: "rotation"` y `snap` da la perilla sin código propio. Un tween sobre un objeto interpola la serie y las lecturas. |

### Qué dicen los datos

| Paquete | Peso minificado con gzip |
| --- | --- |
| `gsap` 3.15.1, solo el núcleo | 28 495 bytes |
| `gsap` 3.15.1 con Draggable | 41 389 bytes |

Medición propia el 14 de diciembre de 2026. Se empaquetó con esbuild minificado y se comprimió con `gzip -9`. La meta del front es 260 kB de JavaScript inicial con gzip, así que GSAP con Draggable ocupa cerca de una sexta parte.

La licencia de `gsap` en npm es la "Standard 'no charge' license" de [gsap.com/standard-license](https://gsap.com/standard-license). No es una licencia de código abierto como MIT.

## Decisión

El front usa `gsap` y `@gsap/react`, con el plugin Draggable. El movimiento se crea con `useGSAP` o se limpia al desmontar. Con `prefers-reduced-motion: reduce` la curva y las lecturas cambian directo. No se usan ScrollTrigger, Flip ni Inertia.

## Consecuencias

**Buenas.** La perilla y la curva se mueven sin código propio de arrastre ni de interpolación.

**Malas.** Agrega unos 41 kB con gzip al JavaScript inicial. La licencia no es de código abierto, así que hay que revisarla si el proyecto cambia de uso.

**Neutras.** Recharts sigue con `isAnimationActive={false}`. El movimiento de la curva lo hace GSAP.

## Relacionadas

- [ADR 0005](0005-front-react.md) fija las librerías del front que este registro amplía.
- [ADR 0013](0013-fuente-desde-fontshare.md) decide cómo se carga la fuente del front.
- [docs/diseno-web.md](../diseno-web.md) describe el lenguaje de movimiento.
