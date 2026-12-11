# ADR 0008. Herramientas de calidad

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

Son cuatro equipos con experiencia mixta y varios integrantes trabajan en Windows. Cuantas menos herramientas haya que configurar, menos fallas habrá al empezar.

## Opciones

| Parte | Opción | Resultado | Razón |
| --- | --- | --- | --- |
| Formato y lint | Biome | Elegida | Es una herramienta en lugar de dos. |
| Formato y lint | ESLint con Prettier | Descartada | Son dos herramientas que configurar. Tiene más reglas que Biome. |
| Hooks de git | Lefthook | Elegida | Filtra los archivos preparados, los vuelve a preparar después de corregirlos y corre los trabajos en paralelo, todo desde `lefthook.yml`. |
| Hooks de git | Husky | Descartada | Ejecuta scripts de shell. Su página no describe filtrar archivos preparados ni correr en paralelo. Pesa menos que Lefthook, 44 kB contra 13.4 MB. |
| Pruebas | Vitest | Elegida | Usa la configuración de Vite del front y su interfaz es compatible con Jest. Con Jest habría una configuración aparte de la de Vite. |

### Qué dicen los datos

![Barras horizontales. Paquetes de formato y lint: Biome 4, ESLint con Prettier 99. Segundos en 300 archivos: Biome 0.5, ESLint con Prettier 5.5. Paquetes de pruebas: Vitest 37, Jest con ts-jest 293.](img/0008-calidad.svg)

Medición propia con npm, 10 de diciembre de 2026, una sola corrida.

La velocidad se midió sobre 300 archivos de TypeScript de unas 80 líneas cada uno. Biome hizo formato y lint juntos. ESLint con typescript-eslint y Prettier sumaron sus dos corridas. Los paquetes incluyen TypeScript en los dos casos.

Hay un dato en contra. Husky instala un paquete de 44 kB y Lefthook instala dos con un binario de 13.4 MB, así que en tamaño gana Husky. Lefthook se queda por filtrar archivos preparados y correr en paralelo. Esas funciones salen de la documentación de cada herramienta y no se midieron.

Con TypeScript 7.0.2, ts-jest falló en las 40 suites de prueba de la medición y pide instalar un alias de TypeScript 6. Vitest corrió las 40 suites, 800 pruebas, sin configuración extra.

## Decisión

Usaremos Biome para formato y lint, Lefthook para los hooks y Vitest para las pruebas de todos los paquetes.

## Consecuencias

**Buenas.** Hay una herramienta menos que configurar. Lefthook revisa solo los archivos preparados.

**Malas.** Biome no tiene todas las reglas de ESLint.

**Neutras.** Biome cubre las reglas que este proyecto necesita. Si alguna falta, se revisa este registro.
