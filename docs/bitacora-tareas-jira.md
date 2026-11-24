# Bitácora de tareas de Jira: Favoritos, guards y 404

**Responsable**: Rogelio Sosa Luna (cuenta de GitHub `Rro0O`) · **Rama**: `Rro0O`  
**Proyecto Jira**: KAN (DonDoDontonbori) · **Tarea padre**: [KAN-69](https://dondodontonbori.atlassian.net/browse/KAN-69) · **Épica**: KAN-23 "Pruebas de Software"  
**Entrega del curso**: miércoles 2 de diciembre, 11:00

Este documento explica, tarea por tarea, qué pide Jira, cómo se resolvió y con qué pasos. **Se actualiza al terminar cada tarea**: se cambia su estado en el resumen y se completa su sección.

> Procedimiento base de todo el trabajo: repositorio `jp-garduno/software-testing-fall-2026` (ver "Fuentes" en cada tarea).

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

## Contexto del módulo

- **Alcance**: favoritos (`src/app/shared/services/favorites-services.ts`, `src/app/pages/comics/favorites/`), guards (`src/app/shared/guards/`), directiva `hasRole` (`src/app/shared/directives/has-role/`) y las páginas `not-found/` y `forbidden/`.
- **Herramientas acordadas por el equipo (KAN-23)**: Jest con cobertura en la carpeta `test/`, Supertest para la API y Selenium para E2E.
- **Detalle importante**: el proyecto ya tiene specs de Angular con Vitest (`ng test`). Jira dice que esas no cuentan como pruebas de Jest en `test/`. Lo resuelve KAN-63 (configuración de Jest, a cargo de otra persona) y condiciona KAN-82 y KAN-91.

---

## KAN-81: Diseñar casos de caja negra de favoritos, guards y 404 (EP y BVA)

**Estado**: Hecha en la rama `Rro0O`, falta PR y revisión.  
**Tarea padre**: KAN-69 · **Etiquetas**: `pruebas-caja-negra`, `sprint-2`

### Qué pide la tarea

Historia de usuario: como equipo de Pruebas, casos de caja negra de favoritos y navegación protegida para verificar que cada usuario vea solo lo que le corresponde.

Criterios de aceptación de Jira y cómo se cumplieron:

| Criterio                                                                                               | Cómo se cumple                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4 o más casos con la plantilla común                                                                   | 42 casos (TC-001 a TC-042). Cada uno lleva requisito, técnica, prioridad, precondiciones, pasos, resultado esperado y estado, tomados de `test-case-template.md`. Es una versión compacta de la plantilla (sin evidencia ni "resultado real" porque aún no se ejecutan) |
| Particiones: anónimo/registrado; favorito nuevo/repetido; ruta pública/privada/restringida/inexistente | Sección 2.1 del documento. Anónimo/registrado: TC-007, TC-020 a TC-025. Nuevo/repetido: TC-001, TC-003. Pública: TC-042. Privada: TC-020, TC-026. Restringida: TC-022, TC-024. Inexistente: TC-036 a TC-040                                                             |
| Valores límite: lista de favoritos vacía y con un solo elemento                                        | TC-008 (0 favoritos) y TC-009 (1 favorito), más 4, 5, 8 y 9 por el tamaño de página de 4 (TC-010 a TC-013)                                                                                                                                                              |
| Casos enlazados a RF-07 y RNF-06                                                                       | Columna "Jira" de la matriz de trazabilidad. **Supuesto**: RF-07 = favoritos y RNF-06 = control de acceso. Esos IDs no están definidos todavía (la matriz oficial es KAN-64); hay que confirmarlo con quien la redacte                                                  |

### Cómo se hizo (pasos)

1. **Leer el procedimiento** en `jp-garduno/software-testing-fall-2026`: `team-project/milestones/milestone-3-black-box.md` (sección 3 "Test Cases" y checklist), `team-project/templates/test-case-template.md` y `04-black-box-testing/theory/` (EP, BVA y tablas de decisión).
2. **Leer el código** para saber qué se prueba: `app.routes.ts`, `permission-guard.ts`, `guest-guard.ts`, `pending-changes-guard.ts`, `has-role.ts`, `favorites-services.ts`, `favorites.ts` y `.html`, `heart`, `paginate.ts`, `search-services.ts`, `not-found` y `forbidden`.
3. **Derivar requisitos** de la tabla "Roles y permisos" del README y de las rutas (RF-FAV, RF-GRD y RF-404).
4. **Definir las técnicas**:
   - EP: rol, id de cómic, `data.roles`, texto de búsqueda y URL.
   - BVA: paginación con `PAGE_SIZE = 4`.
   - Tabla de decisión: rol por ruta.
   - Transición de estados: favorito y sesión.
5. **Escribir los casos** (TC-001 a TC-042) con valores concretos.
6. **Armar la matriz de trazabilidad** y la lista de posibles defectos.
7. **Crear los datos de prueba** en `tests/data/` (usuarios del `seed.ts` y cuatro CSV).
8. **Dar formato** con Prettier y la configuración del proyecto.

### Entregables

| Archivo                                                              | Contenido                                                                   |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `docs/milestones/M3/test-cases-favoritos-guards-404.md`              | Alcance, particiones, tabla de decisión, 42 casos, cobertura y trazabilidad |
| `tests/data/test-data.md`                                            | Usuarios, cómics de ejemplo y descripción de los CSV                        |
| `tests/data/guards-roles.csv`                                        | Rol, ruta y resultado esperado de los guards (se reutiliza en KAN-82)       |
| `tests/data/favorites-pagination.csv`                                | Favoritos, páginas y tarjetas esperadas (se reutiliza en KAN-82)            |
| `tests/data/favorites-search.csv`, `tests/data/not-found-routes.csv` | Datos para búsqueda y rutas 404                                             |

### Resultados y hallazgos

- Cobertura por técnica: EP 16, BVA 8, tabla de decisión 12, transición de estados 5 y manejo de errores 1.
- Los casos solo están **diseñados**: ninguno se ejecutó. La ejecución es de KAN-69, KAN-82, KAN-91 y KAN-92.
- Posibles defectos detectados al leer el código (se confirman al ejecutar):
  - **BUG-01**: la ruta `**` está comentada en `app.routes.ts` y `NotFound` no está enlazada, así que una URL inexistente no muestra el 404 (TC-036).
  - **BUG-02**: `Heart` no revisa la sesión y el visitante podría marcar favoritos (TC-007).
  - **BUG-03**: `FavoritesServices.add("")` acepta un id vacío (TC-005).

### Fuentes (jp-garduno/software-testing-fall-2026)

- `team-project/milestones/milestone-3-black-box.md`
- `team-project/templates/test-case-template.md`
- `04-black-box-testing/theory/02-equivalence-partitioning.md`, `03-boundary-value-analysis.md`, `04-decision-tables.md`
- `team-project/guidelines/git-workflow.md` (commits y PR)

### Pendiente de esta tarea

- Abrir el PR y pedir 1 aprobación (regla de `git-workflow.md`).
- Confirmar con KAN-64 qué significan RF-07 y RNF-06.
- Mover KAN-81 a "Done" en Jira cuando el PR se mergee.

---

## KAN-82: Pruebas unitarias de favoritos, guards y directiva de roles

**Estado**: Pendiente.

**Qué pide Jira**: 10 o más pruebas unitarias de `FavoritesServices`, `permissionGuard`, `guestGuard`, `pendingChangesGuard` y la directiva `hasRole`, parametrizadas desde CSV o JSON.

**Procedimiento previsto**: `milestone-4-white-box.md` (Unit Tests), `guidelines/testing-guidelines.md` (AAA y nombres) y `07-data-driven-testing/` (parametrización con datos externos).

**Cómo se hará** y **pasos**: se completa al ejecutar la tarea.

---

## KAN-91: Pruebas de integración de favoritos y rutas protegidas con Supertest

**Estado**: Pendiente.

**Qué pide Jira**: pruebas de integración con Supertest de favoritos y rutas protegidas.

**Nota**: la descripción de KAN-69 dice que `/favorites` en el backend depende de KAN-13 (favoritos persistentes). Hoy no existe ese endpoint (los favoritos viven en memoria en el cliente), así que se empezará por las rutas protegidas (`checkToken`, `requireRole`).

**Procedimiento previsto**: `milestone-4-white-box.md` (Integration Tests).

**Cómo se hará** y **pasos**: se completa al ejecutar la tarea.

---

## KAN-69: Probar el módulo de favoritos, guards y 404

**Estado**: Pendiente (tarea padre; se cierra al terminar las subtareas).

**Qué pide Jira**: ejecutar las pruebas de todos los niveles, cobertura del módulo ≥ 80 %, registrar los bugs en Jira y hacer la reflexión individual.

**Cómo se hará** y **pasos**: se completa al ejecutar la tarea.

---

## KAN-71: Pruebas de rendimiento de carga, estrés y picos

**Estado**: Pendiente.

**Qué pide Jira**: pruebas de carga, estrés y picos (entregable común de Rogelio Sosa en KAN-23).

**Procedimiento previsto**: `09-performance-testing/README.md` y `homework/homework-9.md` (JMeter o alternativas como k6 y Locust).

**Cómo se hará** y **pasos**: se completa al ejecutar la tarea.

---

## KAN-92: E2E con Selenium (feature y Page Object)

**Estado**: Pendiente.

**Qué pide Jira**: un `.feature` con 3 o más escenarios (el favorito persiste, redirección al login con `returnUrl`, 404) y su Page Object, con Selenium.

**Procedimiento previsto**: `milestone-6-system-testing.md` y `08-system-level-testing/` (BDD, Selenium y Page Object Model).

**Cómo se hará** y **pasos**: se completa al ejecutar la tarea.
