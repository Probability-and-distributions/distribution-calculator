# ADR 0006. Idioma del código

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

Las bibliotecas, las rutas de la primera idea del grupo y los ids de las distribuciones están en inglés. El equipo y los lectores de las guías hablan español.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Todo en español | Descartada | El código se leería mezclado con los nombres en inglés de las bibliotecas. |
| Todo en inglés | Descartada | Los mensajes al usuario y la documentación del equipo se escriben mejor en español. |
| Identificadores en inglés, texto en español | Elegida | El código se lee parejo junto a las bibliotecas y el texto queda para quien lo lee. |

## Decisión

Los identificadores van en inglés. Los mensajes al usuario, los comentarios y la documentación del equipo van en español.

## Consecuencias

**Buenas.** El código se lee parejo junto a las bibliotecas. Los nombres del dominio son pdf, cdf, mean y variance.

**Malas.** Cada persona escribe en dos idiomas y a veces tendrá que decidir de qué lado cae un nombre.

**Neutras.** El README en inglés para quien reclute es una excepción que fija la guía de contribución y no este registro.
