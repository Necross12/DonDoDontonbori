# Bitácora de tareas de Jira: Favoritos, guards y 404

**Responsable**: Rogelio Sosa Luna (cuenta de GitHub `Rro0O`) · **Rama**: `Rro0O`  
**Proyecto Jira**: KAN (DonDoDontonbori) · **Tarea padre**: [KAN-69](https://dondodontonbori.atlassian.net/browse/KAN-69) · **Épica**: KAN-23 "Pruebas de Software"  
**Entrega del curso**: miércoles 2 de diciembre, 11:00

Este documento explica, tarea por tarea, qué pide Jira, cómo se resolvió y con qué pasos. **Se actualiza al terminar cada tarea**: se cambia su estado en el resumen y se completa su sección.

> Procedimiento base de todo el trabajo: repositorio `jp-garduno/software-testing-fall-2026`, ajustado a los acuerdos del equipo en el plan de pruebas de KAN-64 (rama `docs/KAN-64-plan-de-pruebas`, aún sin mergear a `main`).

## Resumen

| Tarea                                                         | Qué se entrega                                | Vence  | Estado                   |
| ------------------------------------------------------------- | --------------------------------------------- | ------ | ------------------------ |
| [KAN-81](https://dondodontonbori.atlassian.net/browse/KAN-81) | Casos de caja negra (EP y BVA)                | 25 nov | Hecha en la rama, sin PR |
| [KAN-82](https://dondodontonbori.atlassian.net/browse/KAN-82) | Pruebas unitarias parametrizadas              | 28 nov | Pendiente                |
| [KAN-91](https://dondodontonbori.atlassian.net/browse/KAN-91) | Pruebas de integración con Supertest          | 29 nov | Pendiente                |
| [KAN-69](https://dondodontonbori.atlassian.net/browse/KAN-69) | Ejecutar todo, cobertura ≥ 80 %, bugs en Jira | 29 nov | Pendiente                |
| [KAN-71](https://dondodontonbori.atlassian.net/browse/KAN-71) | Pruebas de rendimiento (carga, estrés, picos) | 1 dic  | Pendiente                |
| [KAN-92](https://dondodontonbori.atlassian.net/browse/KAN-92) | E2E con Selenium (feature y Page Object)      | 1 dic  | Pendiente                |

Estados usados: Pendiente → En curso → Hecha en la rama → PR abierto → Revisada → Hecha en Jira.

## Contexto del módulo (M5)

- **Alcance**: favoritos (`favorites-services.ts`, `pages/comics/favorites/`), guards (`shared/guards/`), directiva `hasRole`, páginas `not-found/` y `forbidden/`. El plan de KAN-64 también asigna a M5 el tiempo real (RF-09: `services/realtime/`, `room.ts`, `backend/src/core/`).
- **Requisitos del plan de KAN-64**: RF-07 (guardar favoritos y conservarlos en la cuenta), RF-09 (notificaciones en tiempo real) y RNF-06 (401 sin sesión, 403 sin permiso). El documento SSR del proyecto numera distinto (favoritos RF-09, notificaciones RF-11): falta confirmar cuál numeración vale.
- **Herramientas acordadas**: Jest + `ts-jest` y `test.each` en `test/unit/`, Supertest + `mongodb-memory-server` en `test/integration/`, Selenium + Gherkin + Page Object en `test/e2e/`, y k6 (JMeter como alternativa) en `test/performance/`. La estructura y los scripts los define KAN-63.
- **Vitest**: los `.spec.ts` de `src/` se conservan como regresión, pero la evidencia del curso son las pruebas de Jest en `test/`.

---

## KAN-81: Diseñar casos de caja negra de favoritos, guards y 404 (EP y BVA)

**Estado**: Hecha en la rama `Rro0O`, falta PR y revisión.  
**Tarea padre**: KAN-69 · **Etiquetas**: `pruebas-caja-negra`, `sprint-2`

### Qué pide la tarea

Historia de usuario: como equipo de Pruebas, casos de caja negra de favoritos y navegación protegida para verificar que cada usuario vea solo lo que le corresponde.

| Criterio de aceptación de Jira                                                                         | Cómo se cumple                                                                                |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| 4 o más casos con la plantilla común                                                                   | 11 casos detallados con la plantilla de KAN-64 (FAV-01 a FAV-06 y NAV-01 a NAV-05)            |
| Particiones: anónimo/registrado; favorito nuevo/repetido; ruta pública/privada/restringida/inexistente | Tabla "Particiones y valores límite": FAV-01, FAV-02, FAV-03, NAV-14, NAV-03, NAV-02 y NAV-01 |
| Valores límite: lista de favoritos vacía y con un solo elemento                                        | FAV-05                                                                                        |
| Casos enlazados a RF-07 y RNF-06                                                                       | Campo "Requerimiento" de cada caso                                                            |

### Cómo se hizo (pasos)

1. **Leer el procedimiento** en `jp-garduno/software-testing-fall-2026`: `team-project/milestones/milestone-3-black-box.md`, `team-project/templates/test-case-template.md` y `04-black-box-testing/theory/` (EP, BVA y tablas de decisión).
2. **Leer el código**: rutas, guards, `hasRole`, servicio y vista de favoritos, `Heart`, paginación, búsqueda, 404 y 403.
3. **Primera versión**: 42 casos `TC-xxx` en un archivo propio.
4. **Adaptar al plan de KAN-64** cuando se publicó: mismo archivo, IDs (`FAV`, `NAV`, `RT`), plantilla y carpeta de datos que usa todo el equipo.
5. **Detallar** FAV-01 a FAV-06 y NAV-01 a NAV-05; los casos extra quedaron en forma corta (FAV-07 a FAV-14 y NAV-06 a NAV-14).
6. **Corregir un error propio**: la primera versión esperaba que los favoritos se perdieran al recargar (así lo dice el README). RF-07 pide conservarlos, así que FAV-04 espera lo contrario y está bloqueado por KAN-13.
7. **Mover los datos** de `tests/data/` a `test/fixtures/favoritos/`, con la columna `caso`.
8. **Marcar los bloqueados**: FAV-04 y FAV-06 dependen de la API de favoritos (KAN-13).

### Entregables

| Archivo                                          | Contenido                                                                                      |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `docs/milestones/M3/casos/m5-favoritos-rutas.md` | Particiones, tabla de decisión, estados, 11 casos detallados, casos cortos y posibles defectos |
| `test/fixtures/favoritos/rutas-por-rol.csv`      | Rol, ruta y destino de los guards                                                              |
| `test/fixtures/favoritos/paginacion.csv`         | Total de favoritos y páginas esperadas                                                         |
| `test/fixtures/favoritos/busqueda.csv`           | Criterio, texto y resultado                                                                    |
| `test/fixtures/favoritos/rutas-inexistentes.csv` | URL, rol y pantalla esperada                                                                   |

Los usuarios y cómics salen de `test/fixtures/usuarios.json` y `comics.json`, que llegan con el PR de KAN-64.

### Resultados y hallazgos

- Los casos están **diseñados**, ninguno ejecutado.
- Posibles defectos al leer el código: la ruta `**` comentada (KAN-27, NAV-01), `Heart` no revisa la sesión (FAV-02) y `FavoritesServices.add("")` no valida el id (FAV-09). Lo de `Heart` se corrigió al implementar RF-07; con ello FAV-04 y FAV-06 ya no están bloqueados.

### Fuentes

- jp-garduno: `milestone-3-black-box.md`, `test-case-template.md`, `04-black-box-testing/theory/02` a `04`, `guidelines/git-workflow.md`.
- Equipo (KAN-64): `docs/milestones/M3/test-case-template.md`, `test-data.md`, `test-cases.md` y `traceability-matrix.md`.

### Pendiente de esta tarea

- Abrir el PR y pedir 1 aprobación.
- El archivo `m5-favoritos-rutas.md` también existe, vacío de detalle, en la rama de KAN-64: al mergear habrá conflicto y se conserva esta versión.
- Avisar a quien lleva KAN-64 de los casos cortos nuevos, por si van a la matriz.
- Confirmar la numeración de requisitos frente al SSR.
- Mover KAN-81 en Jira cuando el PR se mergee.

---

## RF-07: favoritos guardados en la cuenta (desarrollo previo a las pruebas)

**Estado**: Hecho en la rama `Rro0O`, falta PR y revisión. No es una de mis tareas de pruebas (en Jira es KAN-13), pero FAV-04, FAV-06, KAN-91 y KAN-92 dependían de él.

**Qué se hizo**

- API: `GET /favorites`, `POST /favorites/:comicId` y `DELETE /favorites/:comicId`, todas con sesión. Nuevo: 201; repetido: 200; cómic inexistente: 404; sin token: 401.
- Colección `Favorite` (`userId`, `comicId`, `addedAt`), única por usuario y cómic; se limpia al borrar un cómic o un usuario.
- Angular: los favoritos se cargan, guardan y quitan contra la API y se vacían al cerrar sesión. Sin sesión, el corazón invita a iniciarla.

**Pasos** (TDD: `milestone-5-tdd.md` y `06-test-driven-development/theory/02-red-green-refactor.md`)

1. Configurar Jest, `ts-jest`, Supertest y `mongodb-memory-server`.
2. Rojo: 17 pruebas de integración en `test/integration/favoritos/favorites.test.ts`. El primer commit de esta fase no era un rojo válido (fallaba la conexión a la base, no la función); se corrigió y se comprobó que las 17 fallaban con 404 antes de subir el código.
3. Verde: modelo, controlador, rutas y limpieza.
4. Rojo y verde en Angular (`favorites-services.spec.ts` y `heart.spec.ts`, Vitest).

**Comprobación**: 17/17 de integración (`npm run test:integration`) y 84/84 de Angular. A mano en el navegador, con una base temporal en memoria: el visitante recibe el aviso y el corazón no cambia; el favorito sigue tras recargar y tras cerrar y abrir sesión. No se probó contra la base real ni con Selenium.

---

## KAN-82: Pruebas unitarias de favoritos, guards y directiva de roles

**Estado**: Pendiente.

**Qué pide Jira** (según KAN-69): 10 o más pruebas unitarias de `FavoritesServices`, `permissionGuard`, `guestGuard`, `pendingChangesGuard` y la directiva `hasRole`, parametrizadas desde CSV o JSON.

**Procedimiento previsto**: `milestone-4-white-box.md` (Unit Tests), `guidelines/testing-guidelines.md` y `07-data-driven-testing/`.

---

## KAN-91: Pruebas de integración de favoritos y rutas protegidas con Supertest

**Estado**: Pendiente.

**Nota**: la API de favoritos ya existe en la rama y tiene 17 pruebas de integración (ver RF-07). Faltan las de rutas protegidas (`checkToken`, `requireRole`).

**Procedimiento previsto**: `milestone-4-white-box.md` (Integration Tests).

---

## KAN-69: Probar el módulo de favoritos, guards y 404

**Estado**: Pendiente (tarea padre).

**Qué pide Jira**: pruebas en todos los niveles, cobertura del módulo ≥ 80 %, bugs registrados en Jira y reflexión individual.

---

## KAN-71: Pruebas de rendimiento de carga, estrés y picos

**Estado**: Pendiente.

**Procedimiento previsto**: `09-performance-testing/` y k6 según la estrategia de KAN-64. Requisitos: RNF-01, RNF-02, RNF-04 y RNF-05.

---

## KAN-92: E2E con Selenium (feature y Page Object)

**Estado**: Pendiente.

**Qué pide Jira** (según KAN-69): un `.feature` con 3 o más escenarios (el favorito persiste, redirección al login con `returnUrl`, 404) y su Page Object.

**Procedimiento previsto**: `milestone-6-system-testing.md` y `08-system-level-testing/`.
