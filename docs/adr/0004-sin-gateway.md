# ADR 0004. Sin gateway

- **Estado:** Propuesta
- **Propuesta:** 8 de diciembre de 2026
- **Aceptada:** pendiente
- **Revisión:** dos aprobaciones en el pull request

## Contexto

En la primera idea del grupo, Nginx existía para unir cuatro servicios bajo un dominio. Con el monolito del ADR 0001 hay una sola API, así que ya no hay servicios que unir.

## Opciones

| Opción | Resultado | Razón |
| --- | --- | --- |
| Nginx | Descartada | Con una sola API no hay servicios que unir y sería un proceso más que configurar. |
| Proxy de Vite en desarrollo y la API sirve el front compilado en la demo | Elegida | No hay configuración de Nginx ni de CORS. |
| Ningún proxy | Descartada | El front y la API quedarían en orígenes distintos y habría que configurar CORS. |

### Qué dicen los datos

| Opción | Procesos extra | Configuración extra |
| --- | --- | --- |
| Nginx | 1 | El archivo de configuración de Nginx y su instalación en cada computadora |
| Proxy de Vite | 0 | Una regla de redirección en la configuración de Vite |
| Ningún proxy | 0 | CORS en la API |

Es un conteo de lo que cada opción agrega y no una medición. Vite ya corre en desarrollo, por eso el proxy no suma procesos.

## Decisión

No habrá gateway. En desarrollo, Vite redirige `/api` al puerto 3000. En la demo, la API sirve el front compilado. **Por confirmar:** el puerto 3000, porque el servidor aún no existe en el repositorio.

## Consecuencias

**Buenas.** No hay configuración de Nginx ni de CORS.

**Malas.** Para la demo hay que compilar el front antes de levantar la API, porque la API sirve esos archivos.

**Neutras.** Si se pasa a la opción D del ADR 0001, el gateway vuelve.

## Relacionadas

- [ADR 0001](0001-monolito-modular.md) deja un solo servicio y define la opción D.
