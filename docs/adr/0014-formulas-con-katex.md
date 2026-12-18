# ADR 0014. Fórmulas en LaTeX con KaTeX

- **Estado:** Propuesta
- **Propuesta:** 14 de diciembre de 2026
- **Aceptada:** Pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

El front muestra la densidad, la media y la varianza de cada distribución junto a sus gráficas. Las fórmulas ya están escritas en LaTeX en `docs/distribuciones.md`. Se pidió que el front las muestre en LaTeX y con la calidad de un documento.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| MathML escrito a mano | Descartada | Hay que traducir cada fórmula y se ve distinto en cada navegador. |
| MathJax | Descartada | Pesa más y dibuja más lento que KaTeX. |
| KaTeX 0.19.1, licencia MIT | Elegida | Lee el mismo LaTeX de la documentación y dibuja en una sola pasada. Incluye MathML oculto para lectores de pantalla. |

## Decisión

`apps/web` usa `katex` en la versión exacta 0.19.1, publicada el 23 de octubre de 2026. KaTeX y su hoja de estilos se cargan en un archivo aparte, después del render inicial. Su código pesa 76,5 kB comprimido con gzip y su CSS 3,6 kB. Las fórmulas se copian de `docs/distribuciones.md` a `apps/web/src/formula/formulas.ts`.

## Consecuencias

**Buenas.** Las fórmulas del front y de la documentación son el mismo texto. El JS inicial no crece.

**Malas.** Las fórmulas aparecen un instante después que el resto. Si una fórmula cambia en la documentación, hay que cambiarla también en el front.

**Neutras.** Las fuentes de KaTeX vienen del paquete de npm y Vite las copia al compilar. Ninguna entra al repositorio.

## Relacionadas

- [ADR 0005](0005-front-react.md) fija el front con React y Vite.
- [ADR 0013](0013-fuente-desde-fontshare.md) trata la fuente del texto.
