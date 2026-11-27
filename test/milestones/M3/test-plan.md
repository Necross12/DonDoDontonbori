# Plan de pruebas — DonDoDontonbori

|            |                                                                           |
| ---------- | ------------------------------------------------------------------------- |
| Versión    | 1.0 (24 nov 2026)                                                         |
| Ticket     | KAN-64 · épica KAN-23 Pruebas de Software                                 |
| Autor      | Carlos Olmedo                                                             |
| Periodo    | 24 nov – 2 dic 2026 (entrega: mié 2 dic, 11:00)                           |
| Referencia | `team-project/milestones/milestone-3-black-box.md` §2; `test-strategy.md` |

## 1. Objetivo

Repartir el trabajo de pruebas en **cinco módulos con un responsable cada uno**, decir qué funcionalidades entran en cada módulo, con qué técnica se prueban, en qué fechas y qué riesgos hay. Los casos concretos y su relación con los requerimientos están en `traceability-matrix.md`.

## 2. Módulos y responsables

| Módulo                                                | Responsable   | Ticket | RF / RNF                                       | Código principal                                                                                                                                                                                                                                     |
| ----------------------------------------------------- | ------------- | ------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **M1** Autenticación y usuarios                       | Diego Orozco  | KAN-65 | RF-01, RF-02, RF-15, RF nuevo (KAN-25), RNF-06 | `backend/src/controllers/authController.ts`, `routes/auth.ts`, `routes/users.ts`, `middleware/checkToken.ts`, `requireRole.ts`, `rateLimit.ts`; `src/app/shared/services/auth/`, `session.ts`, `pages/login/`, `register/`, `admin/user-list/`       |
| **M2** Catálogo y búsqueda                            | Gonzalo Celis | KAN-66 | RF-03                                          | `src/app/shared/services/search-services.ts`, `comic-store.ts`, `utils/paginate.ts`, `slugify.ts`, `pages/comics/home/`; `GET /comics`                                                                                                               |
| **M3** Detalle y lector                               | Carlos Olmedo | KAN-67 | RF-04, RF-05, RF-06, RNF-01 (parte funcional)  | `src/app/pages/comics/detail/`, `reader/`, `shared/models/comic.ts`, `chapter.ts`, `involved/`, `shared/api/comic.mapper.ts`; `GET /comics/:id`                                                                                                      |
| **M4** Panel de cómics y tags                         | Diego Gómez   | KAN-68 | RF-10, RF-11, RF-12, RF-13 \*, RF-14           | `src/app/pages/admin/comic-form/`, `comic-list/`, `chapter-manager/`, `shared/validators/`, `tag-services.ts`; `backend/src/controllers/comicController.ts`, `chapterController.ts`, `tagController.ts`, `config/multer.ts`, `validators/schemas.ts` |
| **M5** Favoritos, rutas protegidas, 404 y tiempo real | Rogelio Sosa  | KAN-69 | RF-07, RF-09 \*, RNF-06                        | `src/app/shared/services/favorites-services.ts`, `guards/`, `directives/has-role/`, `services/realtime/`, `room.ts`, `pages/comics/favorites/`, `not-found/`, `forbidden/`; `backend/src/core/socketAuth.ts`, `soket.ts`                             |

**Trabajo transversal**

| Tarea                                                   | Responsable   | Ticket         | RF / RNF                       |
| ------------------------------------------------------- | ------------- | -------------- | ------------------------------ |
| Entorno Jest, Supertest y Playwright en `test/` y en CI | Diego Gómez   | KAN-63         | —                              |
| Estrategia, plan, plantilla, matriz y datos de prueba   | Carlos Olmedo | KAN-64         | Todos                          |
| Reacciones desarrolladas con TDD                        | Gonzalo Celis | KAN-14, KAN-70 | RF-08                          |
| Rendimiento: carga, estrés y picos                      | Rogelio Sosa  | KAN-71         | RNF-01, RNF-02, RNF-04, RNF-05 |
| Verificación de HTTPS al desplegar                      | Diego Orozco  | KAN-29         | RNF-03                         |
| Reporte final, cobertura, README y presentación         | Diego Orozco  | KAN-72         | Todos                          |

\* **RF-09 y RF-13 no tenían módulo en Jira.** Propuesta para la revisión:

- **RF-13 (retirar contenido) va al M4**, porque el retiro se hace desde la lista del panel y KAN-90 ya incluye eliminar un cómic.
- **RF-09 (tiempo real) va al M5**, porque los avisos de nuevo capítulo dependen de los favoritos (RN-08) y así se equilibra la carga del M4.

Si se aprueba, hay que agregar la etiqueta `rf-13` a KAN-68 y `rf-09` a KAN-69.

## 3. Funcionalidades a probar

**Prioridad de prueba** (por riesgo): _Alta_ = seguridad de acceso o flujo principal de lectura o publicación; _Media_ = funcionalidad secundaria; _Baja_ = presentación.
**Niveles:** U = unitaria, I = integración, E2E = sistema.

| ID   | Funcionalidad                                   | RF            | Módulo | Prioridad | Técnicas    | Niveles   | Estado del desarrollo (24 nov) |
| ---- | ----------------------------------------------- | ------------- | ------ | --------- | ----------- | --------- | ------------------------------ |
| F-01 | Inicio de sesión con Google y con credenciales  | RF-01         | M1     | Alta      | EP, BVA     | U, I, E2E | Hecho                          |
| F-02 | Registro de cuenta                              | RF-01         | M1     | Alta      | EP, BVA     | U, I, E2E | Hecho                          |
| F-03 | Cierre de sesión                                | RF-02         | M1     | Alta      | ST          | I, E2E    | Hecho                          |
| F-04 | Roles y estado de las cuentas                   | RF-15         | M1     | Alta      | DT, ST, EP  | U, I, E2E | Hecho                          |
| F-05 | Nombre del usuario en la página                 | RF nuevo      | M1     | Baja      | EP          | U, E2E    | En curso (KAN-25)              |
| F-06 | Catálogo con búsqueda por criterio y paginación | RF-03         | M2     | Alta      | EP, BVA     | U, I, E2E | Hecho                          |
| F-07 | Detalle del cómic con capítulos ordenados       | RF-04         | M3     | Alta      | EP, BVA     | U, I, E2E | Parcial (KAN-93, KAN-27)       |
| F-08 | Lector de capítulos con carga diferida          | RF-05         | M3     | Alta      | EP, BVA     | U, E2E    | Parcial (KAN-11)               |
| F-09 | Progreso de lectura                             | RF-06         | M3     | Media     | ST, EP      | U, I      | Pendiente (KAN-12)             |
| F-10 | Favoritos                                       | RF-07         | M5     | Alta      | EP, BVA, ST | U, I, E2E | Parcial (KAN-13)               |
| F-11 | Reacciones predefinidas                         | RF-08         | TDD    | Media     | EP, ST      | U, I      | Pendiente (KAN-14)             |
| F-12 | Notificaciones en tiempo real                   | RF-09         | M5     | Media     | ST, EP, DT  | U, I, E2E | En revisión (KAN-15)           |
| F-13 | Crear y editar cómics                           | RF-10         | M4     | Alta      | EP, BVA, DT | U, I, E2E | Hecho                          |
| F-14 | Subida de portadas y capítulos                  | RF-11         | M4     | Alta      | EP, BVA, DT | U, I, E2E | En curso (KAN-26)              |
| F-15 | Estado de publicación del cómic                 | RF-12         | M4     | Media     | ST          | I, E2E    | Hecho                          |
| F-16 | Retiro de contenido por el administrador        | RF-13         | M4     | Media     | DT, EP      | I, E2E    | Parcial (KAN-18)               |
| F-17 | Gestión de tags                                 | RF-14         | M4     | Media     | EP, BVA, DT | I, E2E    | Parcial (KAN-16)               |
| F-18 | Rutas protegidas y página 404                   | RNF-06, RF-04 | M5     | Alta      | DT, EP      | U, E2E    | Parcial (404 en KAN-27)        |

## 4. Técnicas por módulo

| Módulo | EP                                                                                 | BVA                                                                                                                                       | Tabla de decisión                       | Transición de estados                                                   |
| ------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------- |
| M1     | Correo válido o inválido; credenciales correctas o no; campos extra en el registro | Contraseña 7/8/72/73; nombre 0/1/60/61; intento 20/21 de login                                                                            | **Permisos por rol** (obligatoria)      | Sesión; cuenta active ↔ banned                                          |
| M2     | Criterio con o sin resultados; texto vacío                                         | Página 0/1/última/última+1; 4 y 5 cómics (`PAGE_SIZE = 4`); texto de 1 carácter                                                           | —                                       | —                                                                       |
| M3     | Cómic existente o inexistente; capítulo existente o no                             | Primer y último capítulo; cómic con 0 capítulos                                                                                           | —                                       | Capítulo no leído → leído                                               |
| M4     | Tipo de archivo; datos del cómic                                                   | Título 2/3/80/81; descripción 19/20/500/501; géneros 0/1/10/11; imagen 8 MiB ± 1 byte; 80/81 imágenes; PDF 50 MiB ± 1 byte; tag 0/1/40/41 | Dueño y rol al editar, subir o eliminar | **Estado del cómic** ongoing / paused / completed (obligatorio)         |
| M5     | Con o sin sesión; favorito repetido                                                | Lista con 0 y 1 favoritos                                                                                                                 | Rol por ruta protegida                  | Conexión conectado / reconectando / desconectado; favoritos al recargar |

## 5. Entregables de cada módulo

Según KAN-65 a KAN-69, cada responsable entrega:

1. **Caja negra:** 4 o más casos detallados con la plantilla única.
2. **Unitarias:** 10 o más con Jest, con dependencias simuladas y datos parametrizados desde CSV o JSON (`beforeEach`/`afterEach`).
3. **Integración:** 4 o más con Supertest.
4. **E2E:** un `*.test.ts` de Playwright con 3 o más escenarios en `test/aceptacion/<elemento>/`.
5. **Cobertura** del módulo ≥ 80 % (≥ 90 % en M1).
6. **Defectos** registrados en Jira y **reflexión individual** (M7).

| Módulo | Caja negra (25 nov) | Unitarias (28 nov) | Integración (29 nov) | E2E (1 dic) |
| ------ | ------------------- | ------------------ | -------------------- | ----------- |
| M1     | KAN-73              | KAN-74             | KAN-83               | KAN-84      |
| M2     | KAN-75              | KAN-76             | KAN-85               | KAN-86      |
| M3     | KAN-77              | KAN-78             | KAN-87               | KAN-88      |
| M4     | KAN-79              | KAN-80             | KAN-89               | KAN-90      |
| M5     | KAN-81              | KAN-82             | KAN-91               | KAN-92      |

**Dónde se escriben los casos.** Para no pisarse en los PR, cada módulo escribe sus casos detallados en su propio archivo: `docs/milestones/M3/casos/m1-autenticacion.md`, `m2-catalogo.md`, `m3-detalle-lector.md`, `m4-panel.md` y `m5-favoritos-rutas.md`. El índice `docs/milestones/M3/test-cases.md` enlaza los cinco.

## 6. Calendario

Las fechas siguen los vencimientos de Jira. Además, el 24 nov se entrega Diseño y el 27 nov Calidad.

| Fecha             | Qué                                                                                                    | Tickets                | Responsable                     |
| ----------------- | ------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------- |
| mar 24 nov        | Estrategia, plan, plantilla, matriz y datos de prueba en PR                                            | KAN-64                 | Carlos Olmedo                   |
| mié 25 nov        | Revisión y aprobación del PR del plan                                                                  | KAN-64                 | Los cinco                       |
| mié 25 nov        | Entorno Jest + Supertest + Playwright funcionando en CI (**venció el 22 nov y bloquea todo lo demás**) | KAN-63                 | Diego Gómez                     |
| mié 25 nov        | Casos de caja negra detallados por módulo                                                              | KAN-73, 75, 77, 79, 81 | Cada responsable                |
| jue 26 nov        | Matriz entregada a Calidad para la RTM                                                                 | KAN-54                 | Carlos Olmedo → Carlos Cevallos |
| sáb 28 nov        | Pruebas unitarias                                                                                      | KAN-74, 76, 78, 80, 82 | Cada responsable                |
| dom 29 nov        | Pruebas de integración con Supertest                                                                   | KAN-83, 85, 87, 89, 91 | Cada responsable                |
| dom 29 nov        | Despliegue en Render (habilita rendimiento y E2E de humo)                                              | KAN-29                 | Diego Orozco                    |
| lun 30 nov        | **Corte intermedio:** matriz con resultados, defectos en Jira y reasignación si alguien va atrasado    | —                      | Los cinco                       |
| mar 1 dic         | E2E con Playwright                                                                                     | KAN-84, 86, 88, 90, 92 | Cada responsable                |
| mar 1 dic         | Ciclos TDD de reacciones documentados                                                                  | KAN-70                 | Gonzalo Celis                   |
| mar 1 dic         | Pruebas de rendimiento                                                                                 | KAN-71                 | Rogelio Sosa                    |
| mar 1 dic (noche) | **Congelamiento:** corrida completa en CI, cobertura final y estados finales en la matriz              | —                      | Los cinco                       |
| mié 2 dic, 11:00  | Reporte final, README y presentación                                                                   | KAN-72                 | Diego Orozco                    |

## 7. Riesgos

| #    | Riesgo                                                                                                                                                                                                                                                                               | Probabilidad | Impacto                         | Mitigación                                                                                                                                                                                                                | Dueño                       |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| R-01 | **El entorno de pruebas (KAN-63) está atrasado.** Venció el 22 nov, la carpeta `test/` no existe todavía y `jest.config.js` apunta a `tsconfig.test.json` (que no existe) y solo mide cobertura de `src/**/*.ts`, así que deja fuera `backend/src/`.                                 | Alta         | Alto: bloquea los cinco módulos | Es la prioridad del 25 nov. Mientras tanto, cada quien escribe sus casos y sus CSV. Hay que agregar `backend/src/**/*.ts` y `src/app/**/*.ts` a `collectCoverageFrom`.                                                    | Diego Gómez                 |
| R-02 | **Funcionalidades sin terminar:** progreso de lectura (KAN-12), reacciones (KAN-14), API de favoritos (KAN-13), retiro lógico (KAN-18) y carga diferida del lector (KAN-11).                                                                                                         | Alta         | Medio                           | Los casos se diseñan igual (el hito lo permite) y se marcan _Bloqueado_ con su ticket. El porcentaje se reporta sobre ejecutados y sobre planeados.                                                                       | Cada responsable            |
| R-03 | **La página 404 no está activa:** la ruta `**` está comentada en `app.routes.ts`, así que DET-02 y NAV-01 van a fallar hasta que se cierre KAN-27.                                                                                                                                   | Alta         | Bajo                            | Ejecutar, registrar el defecto si sigue igual y volver a probar al cerrar KAN-27.                                                                                                                                         | Carlos Olmedo, Rogelio Sosa |
| R-04 | **Los límites de los documentos no coinciden con el código.** Diseño (SUP-01, SUP-02) pide imágenes ≤ 2 MB y de 1 a 60 páginas; el backend acepta 8 MB y 80. El formulario acepta portadas de hasta 5 MB, pero la API rechaza cuerpos JSON de más de 1 MB (la portada va en base64). | Media        | Medio                           | Probar contra el código (UP-03, UP-06, PAN-09), anotar las diferencias en KAN-36 y decidir con Diseño cuál es el requisito.                                                                                               | Diego Gómez                 |
| R-05 | **Render no está listo antes del 1 dic** (KAN-29 vence el 29 nov).                                                                                                                                                                                                                   | Media        | Alto para rendimiento           | Correr k6 contra la API local con BD de prueba y documentar la diferencia de entorno en el reporte.                                                                                                                       | Rogelio Sosa                |
| R-06 | **Servicios externos** (Google, S3, Atlas) inestables, con costo o con riesgo de tocar datos reales.                                                                                                                                                                                 | Media        | Alto                            | Simularlos en unitarias e integración. En E2E usar una BD de prueba y cómics con id `e2e-*` que se borran al terminar. Nunca correr rendimiento contra la BD de producción sin acuerdo.                                   | Los cinco                   |
| R-07 | **El límite de intentos de login** (20 cada 15 min por IP) hace fallar al azar las suites de login y la prueba de carga de `POST /auth/login`, que sale de una sola IP.                                                                                                              | Alta         | Medio                           | En integración, reiniciar el limitador entre suites (`authLimiter.resetKey`); AUTH-13 prueba el límite a propósito. En k6, medir el login aparte o contra un entorno con el límite ampliado por variable, y documentarlo. | Diego Orozco, Rogelio Sosa  |
| R-08 | **Dos herramientas de unitarias** (Vitest en `src/` y Jest en `test/`) causan confusión o doble trabajo.                                                                                                                                                                             | Media        | Bajo                            | Regla: lo nuevo va en Jest dentro de `test/`; los specs de Vitest se quedan como regresión.                                                                                                                               | Los cinco                   |
| R-09 | **Poco tiempo:** 8 días, con las entregas de Diseño (24 nov) y Calidad (27 nov) en medio.                                                                                                                                                                                            | Alta         | Alto                            | Ejecutar primero los casos de prioridad Alta; el corte del 30 nov sirve para reasignar.                                                                                                                                   | Carlos Olmedo               |
| R-10 | **Pruebas dependientes entre sí** o de datos compartidos (orden de ejecución, BD sucia) que fallan al azar en CI.                                                                                                                                                                    | Media        | Medio                           | Cada prueba crea y limpia sus datos (`beforeEach`/`afterEach`) y cada suite usa una BD efímera.                                                                                                                           | Los cinco                   |

## 8. Seguimiento

- **Tablero:** épica KAN-23 en Jira, con las etiquetas de nivel de KAN-24.
- **Tickets de módulo:** cada uno mantiene su tabla de pruebas con los **mismos IDs** que la matriz.
- **PR:** uno por módulo y nivel, revisado por otro integrante; para fusionar, el CI tiene que estar en verde.
- **Matriz:** cada responsable actualiza la columna _Estado_ de sus casos al ejecutarlos.
