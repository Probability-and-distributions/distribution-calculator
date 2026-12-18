# ADR 0013. Fuente Switzer desde la API de Fontshare

- **Estado:** Propuesta
- **Propuesta:** 14 de diciembre de 2026
- **Aceptada:** Pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

El front usa una sola familia, Switzer, en los pesos 400 y 600. Switzer se distribuye en Fontshare con la Fontshare Free License, conocida como FFL. Esa licencia no permite subir los archivos de la fuente a un repositorio público, y este repositorio es público.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Archivos `.woff2` dentro del repositorio | Descartada | La FFL lo prohíbe en un repositorio público. |
| La fuente del sistema | Descartada | No da el carácter que pide el diseño. Cada sistema muestra una fuente distinta. |
| La API de Fontshare con una hoja de estilos externa | Elegida | Cumple la licencia y no deja archivos en el repositorio. Fontshare sirve solo los pesos que se piden. |

## Decisión

`apps/web/index.html` carga `https://api.fontshare.com/v2/css?f[]=switzer@400,600&display=swap`, con `preconnect` a `api.fontshare.com` y a `cdn.fontshare.com`. El CSS define una familia de respaldo con `size-adjust` para que el cambio de fuente no mueva el layout. Ningún archivo de fuente entra al repositorio.

## Consecuencias

**Buenas.** Se cumple la licencia. El repositorio no guarda archivos binarios de la fuente.

**Malas.** Cada visita hace una petición a un servidor externo. Si Fontshare no responde, la página se ve con la fuente de respaldo. Fontshare puede saber qué visitas cargan la página.

**Neutras.** Una prueba en el navegador con `document.fonts.check("600 24px Switzer")` confirma que la fuente cargó.

## Relacionadas

- [ADR 0005](0005-front-react.md) fija el front con React y Vite.
- [ADR 0012](0012-movimiento-con-gsap.md) completa las decisiones del front.
