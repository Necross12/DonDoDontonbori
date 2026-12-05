# Evidencias (capturas finales)

Capturas que se pegan en el documento del proyecto (Google Docs, liga en [documentacion.md](../../documentacion.md)) y en el reporte de Pruebas de Software. Esta carpeta **sí se versiona**.

Los reportes que generan las herramientas **no** se suben (indicación de Pruebas de Software): `docs/jest/`, `docs/playwright/`, `docs/capturas/` y `docs/e2e-report/` están en `.gitignore`. Aquí solo van las capturas finales, ya revisadas, de esos reportes.

## Nombres

`NN-descripcion-corta.png`, en minúsculas, sin espacios ni acentos, con el número en el orden en que aparecen en el documento. Ejemplo: `03-e2e-produccion-reporte.png`.

## Qué captura va en cada carpeta

### `entrega-5/` (pruebas, CI y optimización)

| #   | Captura                                                           | Cómo obtenerla                                                    |
| --- | ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| 01  | Ejecución de las pruebas unitarias                                | `npm run test:unit` en la terminal                                |
| 02  | Reporte de cobertura                                              | `npm run test:jest` y `npm run test:docs:jest`                    |
| 03  | e2e contra la API real con el reporte HTML de Playwright          | `npm run e2e` y `npm run e2e:report`                              |
| 04  | Un PR con el workflow de integración continua en verde            | Pestaña _Checks_ del PR en GitHub                                 |
| 05  | Lighthouse antes y después                                        | Ya están en `docs/lighthouse/capturas/`                           |
| 06  | Tamaño del bundle antes y después                                 | Salida de `npm run build` (tabla _Initial total_)                 |
| 07  | La aplicación en ancho de celular (375 px)                        | DevTools → modo dispositivo, 375 px                               |

### `entrega-6/` (despliegue)

| #   | Captura                                                    | Cómo obtenerla                                                      |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------------- |
| 01  | La aplicación funcionando en la URL pública (HTTPS)        | https://dondodontonbori.onrender.com                                |
| 02  | Configuración del hosting y del despliegue automático      | Panel de Render (servicio del frontend y del backend)              |
| 03  | Un despliegue automático exitoso después de un merge a main| Historial de _Events_ / _Deploys_ en Render                         |
| 04  | Las pruebas e2e corriendo contra producción                | `npm run e2e` con `E2E_BASE_URL` de Render y `npm run e2e:report`   |

### `pruebas-de-software/` (reporte de la materia)

| #   | Captura                                                        | Cómo obtenerla                                             |
| --- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| 01  | Jest completo (unitarias e integración) con el resumen         | `npm run test:jest`                                        |
| 02  | Cobertura global y por archivo                                 | `npm run test:docs:jest`                                   |
| 03  | Aceptación BDD con Playwright (reporte HTML)                   | `npm run test:docs` y `npm run test:docs:playwright`       |
| 04  | e2e contra producción                                          | Igual que `entrega-6/04`                                   |
| 05  | Workflows de GitHub Actions en verde (Jest, Playwright, CI)    | Pestaña _Actions_ del repositorio                          |
| 06  | Pruebas de rendimiento (JMeter)                                | `test/rendimiento/` y `test/milestones/M7/`                |
