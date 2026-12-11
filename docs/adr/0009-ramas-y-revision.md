# ADR 0009. Ramas y revisión

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026, actualizada el 10 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

GitHub Free para organizaciones solo permite ramas protegidas y CODEOWNERS en repositorios públicos. La guía de contribución exige dos aprobaciones en cada pull request, y este registro debe decir lo mismo.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Repositorio público con protección | Elegida | Permite proteger `main` y exigir al dueño de cada carpeta sin pagar. |
| Repositorio privado sin protección | Descartada | Nada obligaría a pasar CI ni a recibir revisión. |
| Pedir GitHub Team con GitHub Education | Descartada por ahora | Depende de que el beneficio se conceda a tiempo. |

## Decisión

El repositorio será público. La rama `main` estará protegida. Cada pull request exige CI en verde y dos aprobaciones, una de ellas del dueño de la carpeta. Las reglas valen también para los administradores. Los cambios se integran con squash.

La segunda aprobación debe venir de otro equipo. Eso es un acuerdo del grupo y GitHub no lo comprueba.

## Consecuencias

**Buenas.** `main` no recibe cambios sin revisión ni sin CI en verde.

**Malas.** El código queda visible para cualquiera. En un proyecto escolar sin secretos no es un problema.

**Neutras.** Si el profesor pide repositorio privado, se solicita el beneficio de GitHub Education antes de configurar la protección de ramas.

## Relacionadas

- CONTRIBUTING.md explica el flujo de pull requests.