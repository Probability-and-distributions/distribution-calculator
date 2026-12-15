# ADR 0012. Movimiento del front con GSAP

- **Estado:** Propuesta
- **Propuesta:** 14 de diciembre de 2026
- **Aceptada:** Pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

El front se diseña como un instrumento de laboratorio. Las perillas son los parámetros y las pantallas son las gráficas. El diseño está en [docs/diseno-web.md](../diseno-web.md). Para que el instrumento no se sienta rígido, las piezas se mueven como objetos físicos: la perilla gira con inercia y la de alpha encaja en cada muesca. El círculo activo del riel viaja al nuevo ítem, y la curva pasa de su forma vieja a la nueva.

El [ADR 0005](0005-front-react.md) fija React, Recharts, React Hook Form y TanStack Query. No dice nada del movimiento.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Solo CSS, con `transition` y `@keyframes` | Descartada | No cuesta peso. No da arrastre con inercia ni encaje en muescas, y no puede interpolar los 200 puntos de la serie. Habría que escribir a mano el arrastre, la inercia y el cambio de posición del riel. |
| GSAP con los plugins Flip, Draggable e Inertia | Elegida | Draggable con `type: "rotation"` e `inertia: true` da la perilla sin código propio. Flip mueve el círculo del riel. Un tween sobre un objeto interpola la serie. `gsap.matchMedia()` apaga todo con movimiento reducido. |

### Qué dicen los datos

| Paquete | Peso minificado con gzip |
| --- | --- |
| `gsap` 3.15.1, solo el núcleo | 28 495 bytes |
| `gsap` 3.15.1 con Flip, Draggable e InertiaPlugin | 51 473 bytes |

Medición propia el 14 de diciembre de 2026. Se empaquetó con esbuild minificado y se comprimió con `gzip -9`. La meta del front es 260 kB de JavaScript inicial con gzip, así que GSAP con sus plugins ocupa cerca de una quinta parte.

La licencia de `gsap` en npm es la "Standard 'no charge' license" de [gsap.com/standard-license](https://gsap.com/standard-license). No es una licencia de código abierto como MIT.

## Decisión

El front usa `gsap` y `@gsap/react`, con los plugins Flip, Draggable e InertiaPlugin. Todo el movimiento se crea con `useGSAP`, que lo limpia al desmontar, y dentro de `gsap.matchMedia()`. Con `prefers-reduced-motion: reduce` no hay encendido, rebote, inercia ni transformación de la curva. No se usa ScrollTrigger.

## Consecuencias

**Buenas.** La perilla, el riel y la curva se mueven sin código propio de arrastre ni de interpolación. Un solo lenguaje de movimiento, fijado con `gsap.defaults()`, vale para todo el front.

**Malas.** Agrega unos 51 kB con gzip al JavaScript inicial. La licencia no es de código abierto, así que hay que revisarla si el proyecto cambia de uso.

**Neutras.** Recharts sigue con `isAnimationActive={false}`. El movimiento de la curva lo hace GSAP.

## Relacionadas

- [ADR 0005](0005-front-react.md) fija las librerías del front que este registro amplía.
- [ADR 0013](0013-fuente-desde-fontshare.md) decide cómo se carga la fuente del front.
- [docs/diseno-web.md](../diseno-web.md) describe el lenguaje de movimiento.
