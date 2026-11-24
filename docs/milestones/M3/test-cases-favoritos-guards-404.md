# Casos de prueba de caja negra: favoritos, guards y 404

**Tarea Jira**: KAN-81  
**Módulo del curso**: Caja negra (Módulo 4) · Hito M3  
**Técnicas**: Partición de equivalencia (EP), análisis de valores límite (BVA), tabla de decisión (DT), transición de estados (ST)  
**Estado de la entrega**: solo diseño. Todos los casos quedan como _No ejecutado_; la ejecución se hace en KAN-69, KAN-82, KAN-91 y KAN-92.

> Procedimiento seguido: `jp-garduno/software-testing-fall-2026`, `team-project/milestones/milestone-3-black-box.md` (secciones 3 y 5) y `team-project/templates/test-case-template.md`.

---

## 1. Alcance y requisitos

Los requisitos se derivan de la tabla "Roles y permisos" del [README](../../../README.md), de `src/app/app.routes.ts` y del código de los componentes.

| ID        | Requisito                                                                                        | Prioridad |
| --------- | ------------------------------------------------------------------------------------------------ | --------- |
| RF-FAV-01 | Un usuario con sesión puede agregar y quitar un cómic de sus favoritos con el corazón            | Alta      |
| RF-FAV-02 | Los favoritos son solo para `reader`, `publisher` y `admin`; el visitante no puede usarlos       | Alta      |
| RF-FAV-03 | "Mis favoritos" lista solo los favoritos, con estado vacío, paginación (4 por página) y búsqueda | Alta      |
| RF-GRD-01 | `permissionGuard` manda al visitante a `/login?returnUrl=…`                                      | Alta      |
| RF-GRD-02 | `permissionGuard` manda a `/acceso-denegado` si el rol no está en `data.roles`                   | Alta      |
| RF-GRD-03 | `guestGuard` impide que un usuario con sesión vuelva a `/login` y `/registro`                    | Media     |
| RF-GRD-04 | `pendingChangesGuard` pide confirmación al salir de un formulario con cambios                    | Media     |
| RF-GRD-05 | La directiva `*appHasRole` muestra el elemento solo si el rol actual está en la lista            | Media     |
| RF-GRD-06 | Las rutas públicas (`/`, `/catalogo`, detalle y lector) se abren sin sesión                      | Media     |
| RF-404-01 | Una URL que no existe muestra la página 404 con enlace al catálogo                               | Alta      |

**Enlace con los requisitos del equipo**: el criterio de aceptación de KAN-81 pide enlazar los casos a **RF-07** y **RNF-06**. Estos IDs todavía no están definidos en el repo ni en Jira (la matriz oficial la redacta KAN-64). Supuesto de trabajo, por confirmar con quien lleve KAN-64:

- **RF-07** = favoritos (grupo `RF-FAV-*`).
- **RNF-06** = control de acceso y navegación segura (grupos `RF-GRD-*` y `RF-404-01`).

La columna "Jira" de la matriz de la sección 5 aplica ese supuesto; si cambia la definición, solo hay que actualizar esa columna.

**Fuera de alcance** (se cubre en otras tareas): endpoints de backend (KAN-91), rendimiento (KAN-71), automatización E2E (KAN-92).

## 2. Particiones y valores

### 2.1 Equivalencia (EP)

| Entrada                        | Partición válida                            | Particiones inválidas / especiales                              |
| ------------------------------ | ------------------------------------------- | --------------------------------------------------------------- |
| Rol de sesión                  | `reader`, `publisher`, `admin`              | `visitor` (sin sesión), sesión con rol pero sin token           |
| Id de cómic al marcar favorito | Id existente no vacío (`"absolute-batman"`) | Cadena vacía, id repetido, id que no está en el catálogo        |
| `data.roles` de la ruta        | Lista con roles (`['admin']`)               | Lista vacía `[]` o ausente (solo exige sesión)                  |
| Texto de búsqueda              | Texto con coincidencias                     | Sin coincidencias, vacío, solo espacios, con acentos            |
| URL                            | Ruta declarada (`/catalogo`)                | Ruta inexistente, mayúsculas distintas, id de cómic inexistente |

### 2.2 Valores límite (BVA): paginación de favoritos (`PAGE_SIZE = 4`)

| Favoritos | Páginas esperadas | Tarjetas en la última página | Casos  |
| --------: | ----------------: | ---------------------------: | ------ |
|         0 |                 1 |             0 (estado vacío) | TC-008 |
|         1 |                 1 |                            1 | TC-009 |
|         4 |                 1 |                            4 | TC-010 |
|         5 |                 2 |                            1 | TC-011 |
|         8 |                 2 |                            4 | TC-012 |
|         9 |                 3 |                            1 | TC-013 |

### 2.3 Tabla de decisión: acceso por rol y ruta

| Ruta (roles permitidos)                 | Visitante              | `reader`             | `publisher`          | `admin`    |
| --------------------------------------- | ---------------------- | -------------------- | -------------------- | ---------- |
| `/favoritos` (reader, publisher, admin) | → `/login?returnUrl=…` | Acceso               | Acceso               | Acceso     |
| `/panel` (publisher, admin)             | → `/login?returnUrl=…` | → `/acceso-denegado` | Acceso               | Acceso     |
| `/panel/usuarios` (admin)               | → `/login?returnUrl=…` | → `/acceso-denegado` | → `/acceso-denegado` | Acceso     |
| `/panel/tags` (admin)                   | → `/login?returnUrl=…` | → `/acceso-denegado` | → `/acceso-denegado` | Acceso     |
| `/login`, `/registro` (`guestGuard`)    | Acceso                 | → `/catalogo`        | → `/panel`           | → `/panel` |

Los datos de esta tabla están en `tests/data/guards-roles.csv`.

### 2.4 Transición de estados: favorito de un cómic

```
[No favorito] --toggle / add--> [Favorito]
[Favorito]    --toggle / remove--> [No favorito]
[No favorito] --add (repetido)--> [Favorito]            (idempotente)
[No favorito] --remove--> [No favorito]                 (sin efecto)
[Favorito]    --recargar página--> [No favorito]        (viven solo en memoria, ver README)
```

---

## 3. Casos de prueba

Convenciones: **Estado** inicial _No ejecutado_. Los usuarios y comics de ejemplo salen de `tests/data/test-data.md`.

### Favoritos (RF-FAV-01, RF-FAV-02)

#### TC-001: Agregar un cómic a favoritos

**Requisito**: RF-FAV-01 · **Técnica**: EP · **Prioridad**: Alta  
**Precondiciones**: sesión como `reader`; catálogo cargado.  
**Datos**: cómic `absolute-batman` (no es favorito).  
**Pasos**: 1) Ir a `/catalogo`. 2) Pulsar el corazón de la tarjeta de `absolute-batman`.  
**Resultado esperado**: el corazón queda activo (`aria-pressed="true"`, etiqueta "Quitar de favoritos") y `favoriteChange` emite `true`.  
**Estado**: No ejecutado

#### TC-002: Quitar un cómic de favoritos

**Requisito**: RF-FAV-01 · **Técnica**: ST · **Prioridad**: Alta  
**Precondiciones**: sesión `reader`; `absolute-batman` ya es favorito.  
**Pasos**: 1) Abrir `/comics/absolute-batman`. 2) Pulsar el corazón.  
**Resultado esperado**: el corazón queda inactivo (etiqueta "Agregar a favoritos"), `favoriteChange` emite `false` y el cómic ya no aparece en `/favoritos`.  
**Estado**: No ejecutado

#### TC-003: Agregar el mismo cómic dos veces

**Requisito**: RF-FAV-01 · **Técnica**: EP (id repetido) · **Prioridad**: Media  
**Precondiciones**: servicio de favoritos vacío.  
**Pasos**: 1) `add("ben-10-dynamite")`. 2) `add("ben-10-dynamite")` otra vez.  
**Resultado esperado**: la lista de ids contiene un solo elemento (no se duplica).  
**Estado**: No ejecutado

#### TC-004: Quitar un cómic que no es favorito

**Requisito**: RF-FAV-01 · **Técnica**: EP (partición inválida) · **Prioridad**: Media  
**Precondiciones**: favoritos con solo `initial-d`.  
**Pasos**: `remove("absolute-batman")`.  
**Resultado esperado**: no hay error y la lista sigue siendo `["initial-d"]`.  
**Estado**: No ejecutado

#### TC-005: Agregar un favorito con id vacío

**Requisito**: RF-FAV-01 · **Técnica**: EP (partición inválida) · **Prioridad**: Media  
**Precondiciones**: favoritos vacíos.  
**Pasos**: `add("")`.  
**Resultado esperado**: el id vacío se rechaza y la lista sigue vacía.  
**Observación para KAN-69**: `FavoritesServices.add` no valida el id; hoy `""` se guardaría. Probable defecto (confirmar al ejecutar).  
**Estado**: No ejecutado

#### TC-006: El favorito se conserva al navegar y se pierde al recargar

**Requisito**: RF-FAV-01 · **Técnica**: ST · **Prioridad**: Media  
**Precondiciones**: sesión `reader`.  
**Pasos**: 1) Marcar `initial-d`. 2) Ir a `/catalogo` y volver a `/favoritos`. 3) Recargar la página.  
**Resultado esperado**: tras el paso 2 sigue en la lista. Tras recargar la lista queda vacía (los favoritos viven solo en memoria, según README).  
**Estado**: No ejecutado

#### TC-007: El visitante intenta marcar un favorito

**Requisito**: RF-FAV-02 · **Técnica**: DT (rol) · **Prioridad**: Alta  
**Precondiciones**: sin sesión (`visitor`).  
**Pasos**: 1) Ir a `/catalogo`. 2) Pulsar el corazón de cualquier tarjeta.  
**Resultado esperado**: no se guarda el favorito; la app pide iniciar sesión (README: Favoritos ✘ para visitante).  
**Observación para KAN-69**: `Heart` no consulta la sesión, así que hoy el visitante sí puede marcarlo. Probable defecto.  
**Estado**: No ejecutado

### Vista "Mis favoritos" (RF-FAV-03): BVA de paginación y búsqueda

Precondición común: sesión `reader`, catálogo con al menos 9 cómics y los favoritos que indica cada caso.

#### TC-008: Cero favoritos

**Técnica**: BVA (límite inferior) · **Prioridad**: Alta  
**Pasos**: abrir `/favoritos` sin favoritos.  
**Esperado**: se muestra "Aún no tienes cómics favoritos. Toca el corazón en cualquier cómic para guardarlo." y no hay paginador de varias páginas.  
**Estado**: No ejecutado

#### TC-009: Un favorito

**Técnica**: BVA (límite + 1) · **Prioridad**: Alta  
**Pasos**: marcar 1 cómic y abrir `/favoritos`.  
**Esperado**: 1 tarjeta, 1 página.  
**Estado**: No ejecutado

#### TC-010: Cuatro favoritos (límite exacto de página)

**Técnica**: BVA · **Prioridad**: Alta  
**Pasos**: marcar 4 cómics y abrir `/favoritos`.  
**Esperado**: 4 tarjetas, 1 sola página.  
**Estado**: No ejecutado

#### TC-011: Cinco favoritos (límite + 1)

**Técnica**: BVA · **Prioridad**: Alta  
**Pasos**: marcar 5 cómics, abrir `/favoritos` y pasar a la página 2.  
**Esperado**: 2 páginas; la página 1 muestra 4 tarjetas y la 2 muestra 1.  
**Estado**: No ejecutado

#### TC-012: Ocho favoritos

**Técnica**: BVA · **Prioridad**: Media  
**Pasos**: marcar 8 cómics.  
**Esperado**: 2 páginas de 4 tarjetas cada una.  
**Estado**: No ejecutado

#### TC-013: Nueve favoritos

**Técnica**: BVA · **Prioridad**: Media  
**Pasos**: marcar 9 cómics.  
**Esperado**: 3 páginas; la tercera tiene 1 tarjeta.  
**Estado**: No ejecutado

#### TC-014: Quitar el último favorito de la última página

**Técnica**: ST · **Prioridad**: Media  
**Precondiciones**: 5 favoritos y se está en la página 2.  
**Pasos**: quitar el único cómic de la página 2 (desde el detalle o el corazón).  
**Esperado**: la vista se ajusta a la página 1 (no queda una página vacía) con 4 tarjetas.  
**Estado**: No ejecutado

#### TC-015: Búsqueda sin coincidencias

**Técnica**: EP · **Prioridad**: Media  
**Precondiciones**: 3 favoritos. Criterio "Cómic".  
**Pasos**: escribir `zzzz` en la búsqueda.  
**Esperado**: se muestra el estado vacío y no hay tarjetas.  
**Estado**: No ejecutado

#### TC-016: Búsqueda ignora mayúsculas y acentos

**Técnica**: EP · **Prioridad**: Media  
**Precondiciones**: un favorito con un género o editorial con acento (por ejemplo "Acción").  
**Pasos**: criterio "Género", escribir `ACCION`.  
**Esperado**: el favorito aparece (la búsqueda normaliza acentos y mayúsculas).  
**Estado**: No ejecutado

#### TC-017: Búsqueda con solo espacios

**Técnica**: EP (partición inválida) · **Prioridad**: Baja  
**Pasos**: escribir `"   "` (3 espacios).  
**Esperado**: no filtra; se muestran todos los favoritos.  
**Estado**: No ejecutado

#### TC-018: Cambiar el criterio de búsqueda reinicia a la página 1

**Técnica**: ST · **Prioridad**: Baja  
**Precondiciones**: 9 favoritos y se está en la página 3.  
**Pasos**: cambiar el criterio de "Cómic" a "Editorial".  
**Esperado**: vuelve a la página 1.  
**Estado**: No ejecutado

#### TC-019: Error al cargar el catálogo

**Técnica**: Manejo de errores · **Prioridad**: Alta  
**Precondiciones**: API detenida o respuesta 500.  
**Pasos**: abrir `/favoritos`.  
**Esperado**: se muestra el estado de error con el mensaje y el botón de reintentar; al reintentar con la API activa se carga la lista.  
**Estado**: No ejecutado

### Guards: `permissionGuard` (RF-GRD-01, RF-GRD-02)

Las filas son las de la tabla de decisión (sección 2.3).

#### TC-020: Visitante entra a `/favoritos`

**Técnica**: DT · **Prioridad**: Alta  
**Pasos**: sin sesión, ir a `/favoritos`.  
**Esperado**: redirige a `/login?returnUrl=%2Ffavoritos`.  
**Estado**: No ejecutado

#### TC-021: `reader`, `publisher` y `admin` entran a `/favoritos`

**Técnica**: DT · **Prioridad**: Alta  
**Pasos**: repetir con cada rol.  
**Esperado**: se muestra "Mis favoritos" en los tres casos.  
**Estado**: No ejecutado

#### TC-022: `reader` entra a `/panel`

**Técnica**: DT · **Prioridad**: Alta  
**Pasos**: sesión `reader`, ir a `/panel`.  
**Esperado**: redirige a `/acceso-denegado` (se ve el 403 con enlace "Volver al catálogo").  
**Estado**: No ejecutado

#### TC-023: `publisher` y `admin` entran a `/panel`

**Técnica**: DT · **Prioridad**: Alta  
**Pasos**: entrar con cada rol.  
**Esperado**: se muestra el dashboard.  
**Estado**: No ejecutado

#### TC-024: `publisher` entra a `/panel/usuarios` y `/panel/tags`

**Técnica**: DT · **Prioridad**: Alta  
**Pasos**: sesión `publisher`, ir a cada URL.  
**Esperado**: redirige a `/acceso-denegado` en ambas.  
**Estado**: No ejecutado

#### TC-025: `admin` entra a `/panel/usuarios` y `/panel/tags`

**Técnica**: DT · **Prioridad**: Alta  
**Pasos**: sesión `admin`, ir a cada URL.  
**Esperado**: se muestra la lista de usuarios y el gestor de tags.  
**Estado**: No ejecutado

#### TC-026: `returnUrl` conserva la ruta completa

**Técnica**: EP · **Prioridad**: Media  
**Pasos**: sin sesión, ir a `/panel/comics/nuevo`.  
**Esperado**: redirige a `/login?returnUrl=%2Fpanel%2Fcomics%2Fnuevo`; tras iniciar sesión como `publisher` vuelve a esa ruta.  
**Estado**: No ejecutado

#### TC-027: Ruta protegida con `data.roles` vacío

**Técnica**: BVA (lista de roles vacía) · **Prioridad**: Media  
**Precondiciones**: ruta de prueba con `data: { roles: [] }`.  
**Pasos**: entrar con sesión `reader`; después sin sesión.  
**Esperado**: con sesión pasa (solo se exige estar logueado); sin sesión redirige a `/login`.  
**Estado**: No ejecutado

#### TC-028: Rol en la sesión pero sin token

**Técnica**: BVA (token vacío) · **Prioridad**: Media  
**Precondiciones**: `role = "reader"` pero `token = ""` (sesión expirada).  
**Pasos**: ir a `/favoritos`.  
**Esperado**: `isLoggedIn` es falso y redirige a `/login`.  
**Estado**: No ejecutado

### Guards: `guestGuard` (RF-GRD-03)

#### TC-029: Visitante entra a `/login` y `/registro`

**Técnica**: DT · **Prioridad**: Media  
**Pasos**: sin sesión, abrir ambas URLs.  
**Esperado**: se muestran los formularios.  
**Estado**: No ejecutado

#### TC-030: `reader` con sesión abre `/login`

**Técnica**: DT · **Prioridad**: Media  
**Pasos**: sesión `reader`, ir a `/login`.  
**Esperado**: redirige a `/catalogo`.  
**Estado**: No ejecutado

#### TC-031: `publisher` y `admin` con sesión abren `/registro`

**Técnica**: DT · **Prioridad**: Media  
**Pasos**: entrar con cada rol y abrir `/registro`.  
**Esperado**: redirige a `/panel`.  
**Estado**: No ejecutado

### Guard `pendingChangesGuard` y directiva `*appHasRole` (RF-GRD-04, RF-GRD-05)

#### TC-032: Salir del formulario sin cambios

**Técnica**: EP · **Prioridad**: Media  
**Pasos**: sesión `publisher`, abrir `/panel/comics/nuevo` sin escribir nada y navegar a `/panel`.  
**Esperado**: sale sin diálogo.  
**Estado**: No ejecutado

#### TC-033: Salir con cambios y confirmar o cancelar

**Técnica**: EP · **Prioridad**: Media  
**Pasos**: escribir un título en `/panel/comics/nuevo`, intentar salir y (a) confirmar; repetir y (b) cancelar.  
**Esperado**: aparece "Tienes cambios sin guardar. ¿Deseas salir sin guardarlos?". Confirmar permite salir; cancelar mantiene la página y el contenido escrito.  
**Estado**: No ejecutado

#### TC-034: `*appHasRole` muestra el elemento al rol permitido

**Técnica**: DT · **Prioridad**: Media  
**Pasos**: abrir `/panel` como `admin` y como `publisher`.  
**Esperado**: los botones "Usuarios" y "Tags" (`['admin']`) aparecen solo para `admin`.  
**Estado**: No ejecutado

#### TC-035: `*appHasRole` reacciona al cambio de sesión

**Técnica**: ST · **Prioridad**: Media  
**Pasos**: con sesión `admin` en `/panel`, cerrar sesión.  
**Esperado**: el elemento restringido desaparece sin recargar; con la lista de roles vacía el elemento nunca se muestra.  
**Estado**: No ejecutado

### Página 404 (RF-404-01)

#### TC-036: URL que no existe

**Técnica**: EP · **Prioridad**: Alta  
**Pasos**: ir a `/esta-ruta-no-existe`.  
**Esperado**: se muestra la página 404 ("No encontramos la página que buscas.") con el botón "Volver al catálogo".  
**Observación para KAN-69**: en `app.routes.ts` la ruta comodín `**` está comentada y `NotFound` no está enlazada a ninguna ruta. Probable defecto: hoy no se mostraría el 404.  
**Estado**: No ejecutado

#### TC-037: El botón "Volver al catálogo" del 404

**Técnica**: EP · **Prioridad**: Media  
**Pasos**: desde la página 404, pulsar el botón.  
**Esperado**: navega a `/catalogo`.  
**Estado**: No ejecutado

#### TC-038: Rutas con mayúsculas distintas

**Técnica**: EP · **Prioridad**: Baja  
**Pasos**: ir a `/Favoritos` y `/CATALOGO`.  
**Esperado**: el router distingue mayúsculas, así que ambas se tratan como rutas inexistentes y muestran el 404.  
**Estado**: No ejecutado

#### TC-039: Cómic con id que no existe

**Técnica**: EP · **Prioridad**: Alta  
**Pasos**: ir a `/comics/id-que-no-existe`.  
**Esperado**: la vista de detalle informa que el cómic no existe (la API responde 404) y no se rompe ni queda cargando.  
**Estado**: No ejecutado

#### TC-040: Ruta inexistente dentro del panel

**Técnica**: DT (guard antes que 404) · **Prioridad**: Media  
**Pasos**: ir a `/panel/xyz` (a) sin sesión, (b) como `admin`.  
**Esperado**: (a) redirige a `/login?returnUrl=%2Fpanel%2Fxyz`; (b) muestra el 404.  
**Estado**: No ejecutado

#### TC-041: Página 403 y su enlace

**Técnica**: EP · **Prioridad**: Baja  
**Pasos**: ir a `/acceso-denegado` y pulsar "Volver al catálogo".  
**Esperado**: se ve el 403 y el botón lleva a `/catalogo`.  
**Estado**: No ejecutado

#### TC-042: El visitante entra a las rutas públicas

**Requisito**: RF-GRD-06 · **Técnica**: EP (ruta pública) · **Prioridad**: Media  
**Precondiciones**: sin sesión.  
**Pasos**: ir a `/`, `/catalogo`, `/comics/absolute-batman` y `/comics/absolute-batman/leer/1`.  
**Esperado**: las cuatro pantallas se muestran sin redirigir al login ni a `/acceso-denegado`.  
**Estado**: No ejecutado

---

## 4. Cobertura por técnica

| Técnica | Casos                                                                    | Total |
| ------- | ------------------------------------------------------------------------ | ----: |
| EP      | TC-001, 003, 004, 005, 015, 016, 017, 026, 032, 033, 036 a 039, 041, 042 |    16 |
| BVA     | TC-008 a TC-013, TC-027, TC-028                                          |     8 |
| DT      | TC-007, TC-020 a TC-025, TC-029 a TC-031, TC-034, TC-040                 |    12 |
| ST      | TC-002, TC-006, TC-014, TC-018, TC-035                                   |     5 |
| Errores | TC-019                                                                   |     1 |

Un caso puede aplicar más de una técnica; aquí se cuenta bajo la técnica principal que indica el caso (42 casos en total, el mínimo del procedimiento es 20).

## 5. Matriz de trazabilidad

| Requisito | Jira (supuesto) | Casos                           | Cobertura |
| --------- | --------------- | ------------------------------- | --------- |
| RF-FAV-01 | RF-07           | TC-001, 002, 003, 004, 005, 006 | 100%      |
| RF-FAV-02 | RF-07           | TC-007                          | 100%      |
| RF-FAV-03 | RF-07           | TC-008 a TC-019                 | 100%      |
| RF-GRD-01 | RNF-06          | TC-020, 026, 027, 028, 040      | 100%      |
| RF-GRD-02 | RNF-06          | TC-021 a TC-025                 | 100%      |
| RF-GRD-03 | RNF-06          | TC-029, 030, 031                | 100%      |
| RF-GRD-04 | RNF-06          | TC-032, 033                     | 100%      |
| RF-GRD-05 | RNF-06          | TC-034, 035                     | 100%      |
| RF-GRD-06 | RNF-06          | TC-042                          | 100%      |
| RF-404-01 | RNF-06          | TC-036 a TC-041                 | 100%      |

## 6. Posibles defectos a confirmar en KAN-69

| ID     | Descripción                                                                | Caso   | Severidad propuesta |
| ------ | -------------------------------------------------------------------------- | ------ | ------------------- |
| BUG-01 | La ruta comodín `**` está comentada: una URL inexistente no muestra el 404 | TC-036 | Alta                |
| BUG-02 | `Heart` no revisa la sesión: el visitante puede marcar favoritos           | TC-007 | Media               |
| BUG-03 | `FavoritesServices.add("")` acepta un id vacío                             | TC-005 | Baja                |

Son hipótesis a partir de leer el código. Se confirman o descartan al ejecutar los casos.
