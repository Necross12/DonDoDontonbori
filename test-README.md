# Pruebas de DonDoDontonbori

Todas las pruebas del curso viven en `test/`. Las unitarias y de integración son de **Jest** (TypeScript) y las de aceptación de **Playwright**; todas se llaman `*.test.ts`, salvo los escenarios Gherkin (`*.feature`) que corre playwright-bdd.

## Equipo y colaboradores

Se conservan las colaboraciones por responsabilidad y materia, ya que el proyecto se trabajó en varias materias.

### Jefe del equipo

| Nombre               | Responsabilidad          | Materia                       | LinkedIn      | GitHub                                     |
| -------------------- | ------------------------ | ----------------------------- | ------------- | ------------------------------------------ |
| Diego Orozco Mólgora | Jefe del equipo, QA y QC | Gestión del proyecto, QA y QC | Diego Molgora | [@Necross12](https://github.com/Necross12) |

### Desarrollo

| Nombre                 | Responsabilidad                   | Materia                | LinkedIn               | GitHub                                         |
| ---------------------- | --------------------------------- | ---------------------- | ---------------------- | ---------------------------------------------- |
| Diego Orozco Mólgora   | Desarrollo frontend/backend       | Desarrollo de software | Diego Molgora          | [@Necross12](https://github.com/Necross12)     |
| Gonzalo Celis Elizondo | Desarrollo, arquitectura y diseño | Desarrollo de software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |

### QA

| Nombre               | Responsabilidad             | Materia                                 | LinkedIn      | GitHub                                     |
| -------------------- | --------------------------- | --------------------------------------- | ------------- | ------------------------------------------ |
| Diego Orozco Mólgora | Responsable exclusivo de QA | Aseguramiento de la Calidad de Software | Diego Molgora | [@Necross12](https://github.com/Necross12) |

### QC

| Nombre                 | Responsabilidad           | Materia                                   | LinkedIn               | GitHub                                         |
| ---------------------- | ------------------------- | ----------------------------------------- | ---------------------- | ---------------------------------------------- |
| Diego Orozco Mólgora   | QC y liderazgo del equipo | Pruebas de Software y Calidad de Software | Diego Molgora          | [@Necross12](https://github.com/Necross12)     |
| Gonzalo Celis Elizondo | QC                        | Pruebas de Software y Calidad de Software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |
| Carlos Olmedo          | QC y pruebas              | Pruebas de Software y Calidad de Software | Carlos Olmedo          | [@carloso222](https://github.com/carloso222)   |
| Diego Gómez Ortiz      | QC y pruebas              | Pruebas de Software y Calidad de Software | Diego Gómez Ortiz      | [@DiegoGom05](https://github.com/DiegoGom05)   |
| Rogelio Sosa           | QC y pruebas              | Pruebas de Software y Calidad de Software | —                      | [@Rro0O](https://github.com/Rro0O)             |

### Idea original

| Nombre                 | Contribución               | Materia                | LinkedIn               | GitHub                                         |
| ---------------------- | -------------------------- | ---------------------- | ---------------------- | ---------------------------------------------- |
| Gonzalo Celis Elizondo | Idea original del proyecto | Desarrollo de software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |

### Arquitectura de la aplicación

| Nombre                           | Contribución                  | Materia                  | LinkedIn                         | GitHub                                         |
| -------------------------------- | ----------------------------- | ------------------------ | -------------------------------- | ---------------------------------------------- |
| Gonzalo Celis Elizondo           | Arquitectura de la aplicación | Arquitectura de Software | Gonzalo Celis Elizondo           | [@ingegonzalo](https://github.com/ingegonzalo) |
| David Eduardo Páez Aguilar       | Arquitectura de la aplicación | Arquitectura de Software | David Eduardo Páez Aguilar       | [@Dakewer](https://github.com/Dakewer)         |
| Álvaro Sebastián Orozco González | Arquitectura de la aplicación | Arquitectura de Software | Álvaro Sebastián Orozco González | —                                              |

### Diseño de la aplicación

| Nombre                 | Contribución                           | Materia            | LinkedIn               | GitHub                                         |
| ---------------------- | -------------------------------------- | ------------------ | ---------------------- | ---------------------------------------------- |
| Diego Orozco Mólgora   | Diseño de la aplicación                | Diseño de Software | Diego Molgora          | [@Necross12](https://github.com/Necross12)     |
| Gonzalo Celis Elizondo | Diseño de la aplicación y arquitectura | Diseño de Software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |

### Colaboración académica

| Nombre                      | Materia o colaboración | LinkedIn                    | GitHub |
| --------------------------- | ---------------------- | --------------------------- | ------ |
| Luis Alberto Sánchez Gatica | Te de manzanilla       | Luis Alberto Sánchez Gatica | —      |

## Estructura

```
test/
├── README.md              # este archivo
├── milestones/            # estrategia, plan, casos de caja negra y matriz (M3) y resultados de rendimiento (M7)
├── compartido/            # lo que usan varios niveles
│   ├── leer-csv.ts        # lector de CSV (respeta comillas)
│   ├── datos.ts           # usuarios y cómics de prueba ya tipados
│   ├── entorno-local.ts   # API real + MongoDB en memoria en :3000 (aceptación y rendimiento)
│   └── datos/             # usuarios.csv, comics.csv, capitulos.csv
├── unitarias/             # Jest, proyecto "unitarias"
│   ├── configuracion/     # setup de Angular (JIT) para Jest
│   └── <elemento>/        # <archivo>.test.ts + datos/*.csv si los necesita
├── integracion/           # Jest + Supertest, proyecto "integracion"
│   ├── configuracion/     # app de prueba, MongoDB en memoria, variables y usuarios
│   └── <elemento>/
├── aceptacion/            # Playwright
│   ├── paginas/           # Page Objects (login-page.ts es el ejemplo a copiar)
│   ├── panel/             # panel.feature + pasos/ (step definitions de playwright-bdd)
│   └── <elemento>/
├── rendimiento/           # JMeter (.jmx), datos/ y evidencia/ de las corridas hechas a mano
```

Cada elemento tiene una carpeta con su archivo de prueba, una carpeta `datos/` con CSV si la prueba es parametrizada y, si aplica, un `.md` con su matriz.

| Nivel       | Elemento                                                                  | Archivo                                                                                | Casos                                                                         | Responsable            |
| ----------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------- |
| Unitaria    | Guards de rutas                                                           | `unitarias/guards/`                                                                    | NAV-02 a NAV-04                                                               | Rogelio Sosa (KAN-82)  |
| Unitaria    | Favoritos (servicio y página)                                             | `unitarias/favoritos/`                                                                 | FAV-01, FAV-03 a FAV-05, FAV-07, FAV-08                                       | Rogelio Sosa (KAN-82)  |
| Unitaria    | Directiva de roles                                                        | `unitarias/directiva-roles/`                                                           | NAV-05                                                                        | Rogelio Sosa (KAN-82)  |
| Unitaria    | Páginas 404 y 403                                                         | `unitarias/paginas-estado/`                                                            | NAV-01, NAV-02                                                                | Rogelio Sosa (KAN-69)  |
| Unitaria    | Formulario de registro                                                    | `unitarias/registro/`                                                                  | AUTH-02, AUTH-06, AUTH-15                                                     | KAN-74                 |
| Unitaria    | Validadores del backend                                                   | `unitarias/validadores/`                                                               | AUTH-02, AUTH-05, AUTH-06, AUTH-09, AUTH-14                                   | KAN-74                 |
| Unitaria    | Panel: validadores, esquemas, TagServices y formulario de cómic           | `unitarias/panel/`                                                                     | PAN-01, PAN-03, PAN-04 a PAN-09, EST-01, EST-02, TAG-01, TAG-02               | Diego Gómez (KAN-68)   |
| Unitaria    | Detalle y lector: modelos, mapper, páginas y componentes de capítulo      | `unitarias/lector/`                                                                    | DET-01, DET-03 a DET-07, LEC-01 a LEC-03, LEC-06, LEC-07                      | Carlos Olmedo (KAN-78) |
| Unitaria    | Autenticación: `requireRole` y ramas del controlador de usuarios          | `unitarias/autenticacion/`                                                             | USR-01, AUTH-03                                                               | KAN-65                 |
| Unitaria    | Optimización: URL de las portadas servidas por la API y `preconnect`      | `unitarias/lector/comic-mapper.test.ts`, `unitarias/paginas-estado/preconnect.test.ts` | POR-10, OPT-01                                                                | Entrega 5              |
| Integración | Autenticación (`/auth`)                                                   | `integracion/autenticacion/`                                                           | AUTH-01, AUTH-02, AUTH-04 a AUTH-09, AUTH-11, AUTH-14                         | KAN-83                 |
| Integración | Cómics (`/comics`)                                                        | `integracion/comics/`                                                                  | DET-01, DET-05, LEC-06, PAN-01, PAN-04, PAN-05, PAN-10, PAN-11                | KAN-87, KAN-89         |
| Integración | Capítulos                                                                 | `integracion/capitulos/`                                                               | UP-01, UP-08 a UP-10                                                          | KAN-89                 |
| Integración | Favoritos (`/favorites`)                                                  | `integracion/favoritos/`                                                               | FAV-01 a FAV-09                                                               | Rogelio Sosa (KAN-91)  |
| Integración | Notificaciones                                                            | `integracion/notificaciones/`                                                          | RF-09                                                                         | Rogelio Sosa (KAN-91)  |
| Integración | Tiempo real                                                               | `integracion/tiempo-real/`                                                             | RT-04, RT-05                                                                  | Rogelio Sosa (KAN-91)  |
| Integración | Panel: editar, estado y eliminar cómics; tags; valores límite             | `integracion/panel/`                                                                   | PAN-01 a PAN-06, PAN-09, EST-01, EST-02, RET-01, RET-02, TAG-01 a TAG-03      | Diego Gómez (KAN-68)   |
| Integración | Detalle y capítulos que recibe el lector (`/comics/:id`)                  | `integracion/lector/`                                                                  | DET-01, DET-03 a DET-05, LEC-01 a LEC-03, LEC-06 (PRG-01 y PRG-02 bloqueados) | Carlos Olmedo (KAN-87) |
| Integración | Inicio de sesión con Google (simulado con `jest.mock`)                    | `integracion/autenticacion/google.test.ts`                                             | AUTH-10, USR-03                                                               | KAN-65                 |
| Integración | Usuarios, roles y permisos (`/users`): tabla de decisión por rol          | `integracion/usuarios/`                                                                | USR-01 a USR-04, AUTH-03                                                      | KAN-65                 |
| Integración | Portadas fuera del JSON (`GET /comics/:id/portada`)                       | `integracion/comics/portada.test.ts`                                                   | POR-01 a POR-09                                                               | Entrega 5              |
| Aceptación  | Portada (humo)                                                            | `aceptacion/portada/`                                                                  | —                                                                             | —                      |
| Aceptación  | Entrar y salir como lector                                                | `aceptacion/autenticacion/`                                                            | AUTH-11                                                                       | KAN-84                 |
| Aceptación  | Panel: crear, formulario inválido, editar estado y eliminar               | `aceptacion/panel/panel.feature`                                                       | PAN-01, PAN-07, EST-01, RET-01                                                | Diego Gómez (KAN-90)   |
| Aceptación  | Lectura: abrir el detalle, leer un capítulo y pasar al siguiente          | `aceptacion/lector/lectura.feature`                                                    | DET-01, DET-02, LEC-01, LEC-02, LEC-03, LEC-06                                | Carlos Olmedo (KAN-88) |
| Aceptación  | Autenticación: entrar, contraseña incorrecta, registro y token alterado   | `aceptacion/autenticacion/autenticacion.feature`                                       | AUTH-01, AUTH-02, AUTH-08, AUTH-12                                            | KAN-84                 |
| Aceptación  | Catálogo: búsqueda por título y editorial, sin resultados y última página | `aceptacion/catalogo/catalogo.feature`                                                 | CAT-01 a CAT-04                                                               | KAN-86                 |
| Aceptación  | Favoritos, rutas protegidas y 404                                         | `aceptacion/favoritos/favoritos.feature`                                               | NAV-01 a NAV-03, FAV-01                                                       | KAN-92                 |
| Rendimiento | Carga, estrés, picos y aviso de capítulo                                  | `rendimiento/`                                                                         | PERF-01 a PERF-05                                                             | Rogelio Sosa (KAN-71)  |

## Cómo correrlas

| Script                     | Qué hace                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `npm test`                 | Todas las pruebas: Jest (unitarias + integración) y después Playwright                             |
| `npm run test:unit`        | Solo las unitarias de Jest                                                                         |
| `npm run test:integration` | Solo las de integración de Jest                                                                    |
| `npm run test:playwright`  | Solo Playwright: genera las pruebas de los `.feature` (`bddgen`) y corre todo                      |
| `npm run test:jest`        | Jest completo con cobertura (texto, HTML y lcov) y umbrales de 80 % y 90 %; es lo que corre CI     |
| `npm run test:coverage`    | Resumen de cobertura de Jest en la terminal                                                        |
| `npm run test:docs`        | Genera cobertura de Jest y el reporte HTML/capturas de Playwright bajo `docs/`                     |
| `npm run test:docs:abrir`  | Abre el reporte de Playwright ya generado                                                          |
| `npm run test:angular`     | Los `*.spec.ts` de `src/` (Vitest de Angular); no son parte de las tareas actuales y corren aparte |

Por nivel:

- **Unitaria** (Jest): `npm run test:unit`. Ejemplo a copiar: `unitarias/guards/guest-guard.test.ts`.
- **Integración** (Jest + Supertest, MongoDB en memoria): `npm run test:integration`. Ejemplo: `integracion/favoritos/favorites.test.ts`; la app y la base de datos de prueba salen de `integracion/configuracion/`.
- **Aceptación / E2E** (Playwright): `npm run test:playwright`. Ejemplo con Page Object: `aceptacion/autenticacion/sesion.test.ts` + `aceptacion/paginas/login-page.ts`. Ejemplo con Gherkin: `aceptacion/panel/panel.feature` + `aceptacion/panel/pasos/panel.steps.ts`.
- **Defectos abiertos**: una prueba que demuestra un defecto que todavía no se corrige se marca con `it.failing` (Jest) o con la etiqueta `@fail` en el `.feature` (playwright-bdd), con la llave de Jira en un comentario. Pasa mientras el defecto siga y falla en cuanto se corrige: ahí se quita la marca y queda como prueba de regresión. Ejemplo: `unitarias/lector/detalle.test.ts` (DET-03, KAN-93).
- **Cobertura**: `npm run test:jest`. El umbral de 80 % (líneas, ramas, funciones y sentencias) se aplica por archivo a los listados en `archivosConUmbral` de `jest.config.js`, y el de 90 % a los de autenticación (`archivosAutenticacion`, componente crítico según la estrategia); al cubrir un archivo nuevo, agréguenlo a la lista que le toque.

Para las pruebas E2E se usa Playwright en lugar de Selenium: corre en el mismo proyecto TypeScript, levanta solo el frontend y la API y ya está en CI. Hay dos formas de escribirlas:

- **Prueba normal** (`*.test.ts`, proyecto `chromium`): un `test()` que usa los Page Objects.
- **Escenario Gherkin** (`*.feature` en español, proyecto `bdd`): con [playwright-bdd](https://vitalets.github.io/playwright-bdd/). Los pasos (`Dado`, `Cuando`, `Entonces`) se implementan en una carpeta `pasos/` junto al `.feature`; `pasos/fixtures.ts` entrega los Page Objects a cada paso. `bddgen` genera las pruebas en `.features-gen/` (ignorada por Git) antes de correr Playwright; si un paso del `.feature` no tiene step definition, `bddgen` falla y dice cuál falta.

Playwright levanta solo el frontend (`npm run start`) y la API de pruebas (`test/compartido/entorno-local.ts`). El puerto 3000 tiene que estar libre: la API de pruebas nunca se conecta a la base de datos real.

La aceptación corre con **un solo worker** también en local (`workers: 1` en `playwright.config.ts`): todas las pruebas comparten la API en memoria y las mismas cuentas, y cuando AUTH-11 cierra la sesión del lector el backend invalida su token (`tokenVersion`), lo que hacía fallar al azar a FAV-01 y NAV-02 si corrían al mismo tiempo. NAV-01 ya no lleva `@fail`: la ruta 404 (`**`) está activa.

## Documentación generada

Los reportes generados por Jest y Playwright se guardan bajo `docs/` en carpetas ignoradas por Git (indicación de Pruebas de Software: los reportes no se suben). Las capturas finales que se usan en el reporte de la materia y en el documento del proyecto van en `docs/evidencias/` (sí se versiona; ver su [README](../docs/evidencias/README.md)):

- `docs/playwright/`: reporte HTML de Playwright.
- `docs/capturas/playwright/`: capturas y trazas de cada prueba de aceptación.
- `docs/jest/cobertura/`: cobertura HTML de Jest y `lcov.info` (lo lee SonarQube).
- `docs/jmeter/`: reportes de JMeter cuando se generan con los comandos de `milestones/M7/performance-results.md`.

## CI (GitHub Actions)

En cada PR a `main` corren `jest.yml` (`npm run test:jest`, falla si no se cumple el umbral) y `playwright.yml` (aceptación). Los dos suben su reporte como artefacto del workflow: `jest-coverage` y `playwright-report`.

En GitHub Actions, el reporte de Playwright y sus capturas se descargan como artefacto del workflow `playwright.yml`. Lo que se corre a mano y se entrega como evidencia (por ejemplo los reportes de JMeter de M7) va en `test/rendimiento/evidencia/`.

## Datos de prueba

Todos los datos son CSV y las listas dentro de una celda se separan con `|`. Qué significa una celda vacía (campo vacío o campo que no se envía) lo explica el comentario al inicio de cada prueba. Los usuarios son solo de prueba (dominio `.test`); ver `milestones/M3/test-data.md`.

## Usuarios de prueba

Se crean con `npm run seed` (solo en entornos de desarrollo); el detalle de cómo se generan vive en el README raíz ([Usuarios de prueba](../README.md#usuarios-de-prueba)):

| Rol           | Correo                  | Contraseña       |
| ------------- | ----------------------- | ---------------- |
| Administrador | `admin@dondo.test`      | `Admin12345`     |
| Publicador    | `publicador@dondo.test` | `Publisher12345` |
| Lector        | `lector@dondo.test`     | `Reader12345`    |

## Entrega 5

### Pruebas e2e contra la API real

Las pruebas de punta a punta usan **Playwright** y corren contra la **API real** del proyecto (la misma que usa la aplicación como `AUTH_URL`: autenticación, cómics y Socket.IO). No usan el entorno local con MongoDB en memoria ni simulan respuestas de red. Están separadas de las pruebas de aceptación de `test/aceptacion/`, que sí usan ese entorno local.

| Elemento             | Ubicación                                                |
| -------------------- | -------------------------------------------------------- |
| Configuración        | `playwright.e2e.config.ts`                               |
| Pruebas y utilidades | `test/e2e/`                                              |
| Variables de ejemplo | `.env.e2e.example`                                       |
| Reporte HTML         | `docs/e2e-report/` (se genera al correr; no se versiona) |

#### Variables de entorno

Las URLs y las credenciales se leen de variables de entorno; no hay valores escritos en el código ni en el repositorio.

```powershell
Copy-Item .env.e2e.example .env.e2e    # macOS/Linux: cp .env.e2e.example .env.e2e
```

| Variable                                         | Descripción                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `E2E_BASE_URL`                                   | URL de la aplicación (`http://localhost:4200` con `npm start`, o la desplegada)      |
| `E2E_API_URL`                                    | URL de la API real (por ejemplo `http://localhost:3000` o la del backend desplegado) |
| `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`         | Usuario de prueba con rol administrador                                              |
| `E2E_PUBLISHER_EMAIL` / `E2E_PUBLISHER_PASSWORD` | Usuario de prueba con rol publicador                                                 |
| `E2E_READER_EMAIL` / `E2E_READER_PASSWORD`       | Usuario de prueba con rol lector                                                     |

Las cuentas son las de [Usuarios de prueba](#usuarios-de-prueba) (arriba, también disponibles en el [README raíz](../README.md#usuarios-de-prueba)). `.env.e2e` está en `.gitignore`: no se sube al repositorio.

#### Datos previos

- Los tres usuarios de prueba deben existir en la API (`npm run seed` los crea en una base local).
- Debe existir al menos un tag, y los cómics de prueba se crean con el género «Acción».
- Si se prueba la app local, debe estar corriendo (`npm start`) y apuntar a la misma API que `E2E_API_URL`.

#### Cómo correrlas

```bash
npx playwright install chromium                          # solo la primera vez
npx playwright test -c playwright.e2e.config.ts --list   # ver las pruebas sin ejecutarlas
npx playwright test -c playwright.e2e.config.ts --project=setup   # solo el login de los 3 roles
npm run e2e                                              # todas las pruebas e2e
npm run e2e:report                                       # abrir el reporte HTML
```

#### Flujos probados

| Archivo              | Flujo                                                                                                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `crud.e2e.ts`        | **CRUD completo.** Inicia sesión por la interfaz como administrador, crea un cómic, lo ve en la lista, lo edita (estado), cancela el borrado y después lo elimina con confirmación.                                                                                                  |
| `sesion.e2e.ts`      | **Sesión y redirección.** Entrar a `/panel/comics` sin sesión redirige a `/login?returnUrl=…` y, al iniciar sesión, regresa a la ruta original. También prueba credenciales inválidas, comprobando que la interfaz muestra el mismo mensaje que responde la API.                     |
| `permisos.e2e.ts`    | **Permisos.** El lector no ve el enlace «Panel» y sus rutas restringidas (`/panel`, `/panel/comics`, `/panel/comics/nuevo`, `/panel/usuarios`) muestran la vista de acceso denegado (403). El publicador ve «Editar» en su cómic pero no «Eliminar», y no entra a `/panel/usuarios`. |
| `tiempo-real.e2e.ts` | **Tiempo real.** Abre dos sesiones: un lector mira el catálogo y el administrador crea un cómic; el cómic aparece en la vista del lector sin recargar la página. Usa el Socket.IO de la API real, por lo que **no hay flujos que corran contra el servidor de prueba**.              |

#### Cómo funcionan

- **Login por la interfaz una sola vez** (en `crud.e2e.ts` y `sesion.e2e.ts`). En las demás pruebas, `auth.setup.ts` inicia sesión por la API una vez por rol y guarda el estado de la sesión (`storageState`), lo que las hace más rápidas.
- **Datos propios y limpieza.** Cada prueba crea sus cómics con un título único (`E2E … <timestamp>`) y los elimina al terminar, incluso si la prueba falla a la mitad (`finally`). Por eso pueden correr varias veces seguidas y en cualquier orden.
- **Sin respuestas simuladas.** Ninguna prueba reemplaza respuestas de red; todo pasa por la API real.

#### Notas

- **Servicio desplegado en Render.** Si se prueba contra el backend desplegado, la primera petición tras un periodo de inactividad puede tardar cerca de un minuto en despertarlo. Conviene abrir la URL del backend antes de correr las pruebas, para evitar fallos por tiempo de espera.
- **Límite de intentos de login.** La API limita el inicio de sesión (20 intentos cada 15 minutos por IP). Cada corrida usa 3 inicios de sesión por API más los de las pruebas de sesión, así que no conviene encadenar muchas corridas seguidas.
- **Pruebas contra datos reales.** Las pruebas crean y eliminan cómics en la base a la que apunta `E2E_API_URL`. Si una corrida se interrumpe, pueden quedar cómics con «E2E» en el título que se deben borrar a mano.
- Las pruebas e2e **no** forman parte del workflow de integración continua (es opcional, porque dependen de que la API esté disponible); el workflow ejecuta lint, build y las pruebas unitarias y de componentes.
