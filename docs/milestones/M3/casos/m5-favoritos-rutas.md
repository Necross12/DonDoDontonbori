# Casos de caja negra — M5 · Favoritos, rutas protegidas, 404 y tiempo real

Responsable: Rogelio Sosa · Ticket: KAN-69 (subtarea KAN-81, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado.

## Casos planeados

- [x] **FAV-01** (EP, Alta; RF-07): Con sesión, agregar un cómic a favoritos → aparece en la lista en 1 s o menos
- [x] **FAV-02** (EP, Alta; RF-07): Sin sesión, agregar a favoritos → invita a iniciar sesión y no cambia nada
- [x] **FAV-03** (EP, Media; RF-07): Agregar el mismo cómic dos veces → una sola entrada
- [x] **FAV-04** (ST, Alta; RF-07): Los favoritos se mantienen al recargar y al cerrar y abrir sesión
- [x] **FAV-05** (BVA, Media; RF-07): Lista con 0 favoritos → estado vacío; quitar el único favorito → vuelve al estado vacío
- [x] **FAV-06** (EP, Alta; RF-07, RNF-06): `GET /favorites` sin token → 401
- [x] **NAV-01** (EP, Media; KAN-27): Ruta inexistente `/xyz` → página 404
- [x] **NAV-02** (DT, Alta; RNF-06): Lector entra a `/panel` → se redirige a `/acceso-denegado`
- [x] **NAV-03** (EP, Alta; RF-07, RNF-06): Sin sesión entra a `/favoritos` → `/login?returnUrl=/favoritos`; al iniciar sesión vuelve a `/favoritos`
- [x] **NAV-04** (EP, Baja; RF-01): Con sesión entra a `/login` o `/registro` → se redirige (guestGuard)
- [x] **NAV-05** (DT, Media; RNF-06): Directiva `hasRole`: muestra u oculta cada acción según el rol
- [ ] **RT-01** (ST, Alta; RF-09): Publicador sube un capítulo en la ventana A → la ventana B, de otro usuario, muestra el aviso sin recargar
- [ ] **RT-02** (ST, Media; RF-09): Se detiene la API → indicador "Reconectando"; al volver → "Conectado" y la lista se resincroniza
- [ ] **RT-03** (ST, Media; RF-09, RF-02): Cerrar sesión → la conexión de Socket.IO se cierra
- [ ] **RT-04** (EP, Alta; RF-09, RNF-06): Conexión al socket sin token o con token inválido → se rechaza con "Necesitas iniciar sesión."
- [ ] **RT-05** (DT, Media; RF-09): El aviso de nuevo capítulo solo llega a quien tiene el cómic en favoritos (RN-08)
- [ ] **RT-06** (EP, Media; RF-09): Navegar varias veces entre vistas → cada evento llega una sola vez (sin listeners duplicados)

## Particiones y valores límite

| Entrada                           | Clases válidas                              | Clases inválidas o especiales              | Casos                          |
| --------------------------------- | ------------------------------------------- | ------------------------------------------ | ------------------------------ |
| Usuario                           | Registrado (`reader`, `publisher`, `admin`) | Anónimo; sesión con rol pero sin token     | FAV-01, FAV-02, NAV-09         |
| Favorito                          | Nuevo                                       | Repetido; quitar uno que no está; id vacío | FAV-01, FAV-03, FAV-08, FAV-09 |
| Ruta                              | Pública                                     | Privada, restringida e inexistente         | NAV-14, NAV-03, NAV-02, NAV-01 |
| Tamaño de la lista (páginas de 4) | 0, 1, 4, 5, 8, 9                            | —                                          | FAV-05, FAV-10                 |
| `data.roles` de una ruta          | Con roles                                   | Lista vacía (solo exige sesión)            | NAV-08                         |

## Tabla de decisión: rol por ruta

| Ruta                              | Visitante            | `reader`           | `publisher`        | `admin`  |
| --------------------------------- | -------------------- | ------------------ | ------------------ | -------- |
| `/favoritos`                      | `/login?returnUrl=…` | Entra              | Entra              | Entra    |
| `/panel`                          | `/login?returnUrl=…` | `/acceso-denegado` | Entra              | Entra    |
| `/panel/usuarios` y `/panel/tags` | `/login?returnUrl=…` | `/acceso-denegado` | `/acceso-denegado` | Entra    |
| `/login` y `/registro`            | Entra                | `/catalogo`        | `/panel`           | `/panel` |

## Transición de estados de un favorito

```text
[No favorito] --agregar--> [Favorito] --quitar--> [No favorito]
[Favorito]    --agregar otra vez--> [Favorito]        (una sola entrada)
[Favorito]    --recargar o cerrar y abrir sesión--> [Favorito]   (RF-07; hoy bloqueado por KAN-13)
```

## Casos detallados

### FAV-01: Agregar un cómic a favoritos con sesión

| Campo                | Valor                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------- |
| Requerimiento        | RF-07 (desarrollo: KAN-13)                                                              |
| Módulo / responsable | M5 – Rogelio Sosa                                                                       |
| Técnica              | EP                                                                                      |
| Nivel                | Unitaria, E2E                                                                           |
| Prioridad            | Alta                                                                                    |
| Archivo de prueba    | `test/unit/favoritos/favorites-service.test.ts`, `test/e2e/favoritos/favoritos.feature` |

**Precondiciones**

- Sesión iniciada como lector (`lector@dondo.test`).
- Catálogo cargado y `absolute-batman` no es favorito.

**Datos de prueba**

| Campo   | Valor             | Por qué (clase o límite)         |
| ------- | ----------------- | -------------------------------- |
| Usuario | lector            | Clase válida: usuario registrado |
| Cómic   | `absolute-batman` | Clase válida: favorito nuevo     |

Archivo de datos: `test/fixtures/usuarios.json`, `test/fixtures/comics.json`

**Pasos**

| #   | Acción             | Resultado esperado del paso                                           |
| --- | ------------------ | --------------------------------------------------------------------- |
| 1   | Abrir `/catalogo`  | Se ve la tarjeta de Absolute Batman con el corazón apagado            |
| 2   | Pulsar el corazón  | El corazón se enciende (`aria-pressed="true"`, "Quitar de favoritos") |
| 3   | Abrir `/favoritos` | Absolute Batman aparece en la lista                                   |

**Resultado esperado**

- El cómic aparece en la lista en 1 s o menos.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/FAV-01.png`
**Defecto:** —

### FAV-02: Un visitante intenta agregar un favorito

| Campo                | Valor                                  |
| -------------------- | -------------------------------------- |
| Requerimiento        | RF-07 (desarrollo: KAN-13)             |
| Módulo / responsable | M5 – Rogelio Sosa                      |
| Técnica              | EP                                     |
| Nivel                | E2E                                    |
| Prioridad            | Alta                                   |
| Archivo de prueba    | `test/e2e/favoritos/favoritos.feature` |

**Precondiciones**

- Sin sesión (sin token guardado).

**Datos de prueba**

| Campo   | Valor       | Por qué (clase o límite)                        |
| ------- | ----------- | ----------------------------------------------- |
| Usuario | visitante   | Clase inválida: anónimo                         |
| Cómic   | `initial-d` | Cómic existente, para aislar la falta de sesión |

Archivo de datos: `test/fixtures/comics.json`

**Pasos**

| #   | Acción                         | Resultado esperado del paso           |
| --- | ------------------------------ | ------------------------------------- |
| 1   | Abrir `/catalogo`              | Se muestran las tarjetas              |
| 2   | Pulsar el corazón de Initial D | La aplicación invita a iniciar sesión |
| 3   | Revisar el corazón             | Sigue apagado                         |

**Resultado esperado**

- Invita a iniciar sesión y no cambia nada.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/FAV-02.png`
**Defecto:** — (posible: el componente `Heart` no revisa la sesión; confirmar al ejecutar)

### FAV-03: Agregar el mismo cómic dos veces

| Campo                | Valor                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-07 (desarrollo: KAN-13)                                                                      |
| Módulo / responsable | M5 – Rogelio Sosa                                                                               |
| Técnica              | EP                                                                                              |
| Nivel                | Unitaria, Integración                                                                           |
| Prioridad            | Media                                                                                           |
| Archivo de prueba    | `test/unit/favoritos/favorites-service.test.ts`, `test/integration/favoritos/favorites.test.ts` |

**Precondiciones**

- Lista de favoritos vacía.
- La parte de integración necesita la API de favoritos (KAN-13).

**Datos de prueba**

| Campo | Valor             | Por qué (clase o límite)                       |
| ----- | ----------------- | ---------------------------------------------- |
| Cómic | `ben-10-dynamite` | Se agrega dos veces: clase "favorito repetido" |

Archivo de datos: `test/fixtures/comics.json`

**Pasos**

| #   | Acción                    | Resultado esperado del paso |
| --- | ------------------------- | --------------------------- |
| 1   | Agregar `ben-10-dynamite` | La lista tiene 1 elemento   |
| 2   | Agregarlo otra vez        | No hay error                |
| 3   | Contar los elementos      | La lista sigue con 1        |

**Resultado esperado**

- Una sola entrada para el cómic.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/FAV-03.txt`
**Defecto:** —

### FAV-04: Los favoritos se mantienen al recargar y al cerrar y abrir sesión

| Campo                | Valor                                  |
| -------------------- | -------------------------------------- |
| Requerimiento        | RF-07 (desarrollo: KAN-13)             |
| Módulo / responsable | M5 – Rogelio Sosa                      |
| Técnica              | ST                                     |
| Nivel                | E2E                                    |
| Prioridad            | Alta                                   |
| Archivo de prueba    | `test/e2e/favoritos/favoritos.feature` |

**Precondiciones**

- API de favoritos disponible (KAN-13).
- Sesión como lector, sin favoritos.

**Datos de prueba**

| Campo   | Valor       | Por qué (clase o límite)       |
| ------- | ----------- | ------------------------------ |
| Usuario | lector      | Usuario registrado             |
| Cómic   | `initial-d` | Estado de partida: no favorito |

Archivo de datos: `test/fixtures/usuarios.json`

**Pasos**

| #   | Acción                                       | Resultado esperado del paso             |
| --- | -------------------------------------------- | --------------------------------------- |
| 1   | Marcar `initial-d` como favorito             | Estado "Favorito"                       |
| 2   | Recargar la página y abrir `/favoritos`      | `initial-d` sigue en la lista           |
| 3   | Cerrar sesión                                | El corazón de `initial-d` se ve apagado |
| 4   | Iniciar sesión otra vez y abrir `/favoritos` | `initial-d` sigue en la lista           |

**Resultado esperado**

- Los favoritos se conservan en la cuenta.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** Bloqueado (KAN-13: hoy los favoritos viven solo en memoria)
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/FAV-04.png`
**Defecto:** —

### FAV-05: Lista con 0 favoritos y al quitar el único favorito

| Campo                | Valor                                        |
| -------------------- | -------------------------------------------- |
| Requerimiento        | RF-07 (desarrollo: KAN-13)                   |
| Módulo / responsable | M5 – Rogelio Sosa                            |
| Técnica              | BVA                                          |
| Nivel                | Unitaria                                     |
| Prioridad            | Media                                        |
| Archivo de prueba    | `test/unit/favoritos/favorites-view.test.ts` |

**Precondiciones**

- Sesión como lector y catálogo cargado.

**Datos de prueba**

| Campo     | Valor | Por qué (clase o límite) |
| --------- | ----- | ------------------------ |
| Favoritos | 0     | Límite inferior          |
| Favoritos | 1     | Límite inferior + 1      |

Archivo de datos: `test/fixtures/favoritos/paginacion.csv`

**Pasos**

| #   | Acción                                   | Resultado esperado del paso                                                          |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | Abrir `/favoritos` sin favoritos         | "Aún no tienes cómics favoritos. Toca el corazón en cualquier cómic para guardarlo." |
| 2   | Agregar un cómic y volver a `/favoritos` | Se ve 1 tarjeta en 1 página                                                          |
| 3   | Quitar ese único favorito                | Vuelve el mensaje de estado vacío                                                    |

**Resultado esperado**

- Estado vacío con 0 elementos, antes y después de quitar el único.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/FAV-05.txt`
**Defecto:** —

### FAV-06: `GET /favorites` sin token responde 401

| Campo                | Valor                                          |
| -------------------- | ---------------------------------------------- |
| Requerimiento        | RF-07, RNF-06 (desarrollo: KAN-13)             |
| Módulo / responsable | M5 – Rogelio Sosa                              |
| Técnica              | EP                                             |
| Nivel                | Integración                                    |
| Prioridad            | Alta                                           |
| Archivo de prueba    | `test/integration/favoritos/favorites.test.ts` |

**Precondiciones**

- La API corre con una base de datos de prueba (mongodb-memory-server).
- Existe la ruta `/favorites` (KAN-13).

**Datos de prueba**

| Campo         | Valor            | Por qué (clase o límite) |
| ------------- | ---------------- | ------------------------ |
| Authorization | (sin encabezado) | Clase inválida: anónimo  |

**Pasos**

| #   | Acción                                      | Resultado esperado del paso         |
| --- | ------------------------------------------- | ----------------------------------- |
| 1   | Enviar `GET /favorites` sin `Authorization` | La API responde                     |
| 2   | Revisar código y cuerpo                     | 401 con "Necesitas iniciar sesión." |

**Resultado esperado**

- 401 y ningún dato de favoritos.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** Bloqueado (KAN-13: la ruta no existe)
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/FAV-06.txt`
**Defecto:** —

### NAV-01: Una ruta inexistente muestra la página 404

| Campo                | Valor                                   |
| -------------------- | --------------------------------------- |
| Requerimiento        | — (desarrollo: KAN-27)                  |
| Módulo / responsable | M5 – Rogelio Sosa                       |
| Técnica              | EP                                      |
| Nivel                | E2E                                     |
| Prioridad            | Media                                   |
| Archivo de prueba    | `test/e2e/favoritos/navegacion.feature` |

**Precondiciones**

- La aplicación web está levantada.

**Datos de prueba**

| Campo | Valor  | Por qué (clase o límite)          |
| ----- | ------ | --------------------------------- |
| URL   | `/xyz` | Clase inválida: ruta no declarada |

Archivo de datos: `test/fixtures/favoritos/rutas-inexistentes.csv`

**Pasos**

| #   | Acción                      | Resultado esperado del paso                          |
| --- | --------------------------- | ---------------------------------------------------- |
| 1   | Abrir `/xyz`                | Se ve "404" y "No encontramos la página que buscas." |
| 2   | Pulsar "Volver al catálogo" | Navega a `/catalogo`                                 |

**Resultado esperado**

- Página 404 con salida al catálogo.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/NAV-01.png`
**Defecto:** KAN-27 (la ruta `**` está comentada en `app.routes.ts`; se espera que falle)

### NAV-02: Un lector entra a `/panel`

| Campo                | Valor                                          |
| -------------------- | ---------------------------------------------- |
| Requerimiento        | RNF-06                                         |
| Módulo / responsable | M5 – Rogelio Sosa                              |
| Técnica              | DT                                             |
| Nivel                | Unitaria, E2E                                  |
| Prioridad            | Alta                                           |
| Archivo de prueba    | `test/unit/favoritos/permission-guard.test.ts` |

**Precondiciones**

- Sesión iniciada como lector.

**Datos de prueba**

| Campo | Valor    | Por qué (clase o límite)                 |
| ----- | -------- | ---------------------------------------- |
| Rol   | `reader` | Registrado sin permiso                   |
| Ruta  | `/panel` | Ruta restringida a `publisher` y `admin` |

Archivo de datos: `test/fixtures/favoritos/rutas-por-rol.csv`

**Pasos**

| #   | Acción              | Resultado esperado del paso           |
| --- | ------------------- | ------------------------------------- |
| 1   | Navegar a `/panel`  | El guard evalúa el rol                |
| 2   | Revisar la URL      | `/acceso-denegado`                    |
| 3   | Revisar la pantalla | Se ve el 403 con "Volver al catálogo" |

**Resultado esperado**

- El lector no entra al panel.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/NAV-02.png`
**Defecto:** —

### NAV-03: Un visitante entra a `/favoritos` y vuelve tras iniciar sesión

| Campo                | Valor                                   |
| -------------------- | --------------------------------------- |
| Requerimiento        | RF-07, RNF-06                           |
| Módulo / responsable | M5 – Rogelio Sosa                       |
| Técnica              | EP                                      |
| Nivel                | E2E                                     |
| Prioridad            | Alta                                    |
| Archivo de prueba    | `test/e2e/favoritos/navegacion.feature` |

**Precondiciones**

- Sin sesión.

**Datos de prueba**

| Campo   | Valor        | Por qué (clase o límite)                      |
| ------- | ------------ | --------------------------------------------- |
| Ruta    | `/favoritos` | Ruta privada                                  |
| Usuario | lector       | Para iniciar sesión después de la redirección |

Archivo de datos: `test/fixtures/usuarios.json`

**Pasos**

| #   | Acción                     | Resultado esperado del paso                |
| --- | -------------------------- | ------------------------------------------ |
| 1   | Abrir `/favoritos`         | Redirige a `/login?returnUrl=%2Ffavoritos` |
| 2   | Iniciar sesión como lector | La API acepta las credenciales             |
| 3   | Revisar la URL             | `/favoritos`                               |

**Resultado esperado**

- Se conserva el destino original.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/NAV-03.png`
**Defecto:** —

### NAV-04: Con sesión no se puede volver a `/login` ni a `/registro`

| Campo                | Valor                                     |
| -------------------- | ----------------------------------------- |
| Requerimiento        | RF-01                                     |
| Módulo / responsable | M5 – Rogelio Sosa                         |
| Técnica              | EP                                        |
| Nivel                | Unitaria                                  |
| Prioridad            | Baja                                      |
| Archivo de prueba    | `test/unit/favoritos/guest-guard.test.ts` |

**Precondiciones**

- Sesión iniciada.

**Datos de prueba**

| Campo | Valor                | Por qué (clase o límite)  |
| ----- | -------------------- | ------------------------- |
| Rol   | `reader`             | Su destino es `/catalogo` |
| Rol   | `publisher`, `admin` | Su destino es `/panel`    |

Archivo de datos: `test/fixtures/favoritos/rutas-por-rol.csv`

**Pasos**

| #   | Acción                             | Resultado esperado del paso                              |
| --- | ---------------------------------- | -------------------------------------------------------- |
| 1   | Ejecutar `guestGuard` con cada rol | Devuelve una redirección                                 |
| 2   | Revisar el destino                 | `reader` → `/catalogo`; `publisher` y `admin` → `/panel` |
| 3   | Ejecutarlo sin sesión              | Devuelve `true`                                          |

**Resultado esperado**

- Solo el visitante ve el login y el registro.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/NAV-04.txt`
**Defecto:** —

### NAV-05: La directiva `hasRole` muestra u oculta acciones según el rol

| Campo                | Valor                                  |
| -------------------- | -------------------------------------- |
| Requerimiento        | RNF-06                                 |
| Módulo / responsable | M5 – Rogelio Sosa                      |
| Técnica              | DT                                     |
| Nivel                | Unitaria                               |
| Prioridad            | Media                                  |
| Archivo de prueba    | `test/unit/favoritos/has-role.test.ts` |

**Precondiciones**

- Un componente de prueba con un elemento marcado `*appHasRole="['admin']"`.

**Datos de prueba**

| Campo | Valor                            | Por qué (clase o límite)     |
| ----- | -------------------------------- | ---------------------------- |
| Rol   | `admin`                          | Está en la lista             |
| Rol   | `visitor`, `reader`, `publisher` | No están en la lista         |
| Lista | `[]`                             | Límite: nadie ve el elemento |

**Pasos**

| #   | Acción                                | Resultado esperado del paso         |
| --- | ------------------------------------- | ----------------------------------- |
| 1   | Mostrar el componente con rol `admin` | El elemento existe                  |
| 2   | Cambiar la sesión a cada otro rol     | El elemento desaparece sin recargar |
| 3   | Usar la lista vacía                   | El elemento no existe               |

**Resultado esperado**

- El elemento solo existe para los roles de la lista.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/NAV-05.txt`
**Defecto:** —

## Casos adicionales en forma corta

No están en la matriz de KAN-64. Amplían los límites y las rutas de error; todos están **No ejecutados**.

| ID     | Caso de prueba (técnica)                  | Entrada                                              | Resultado esperado                                                 |
| ------ | ----------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| FAV-07 | Quitar un favorito (ST)                   | Cómic que ya es favorito                             | Corazón apagado y sale de `/favoritos`                             |
| FAV-08 | Quitar un cómic que no es favorito (EP)   | `absolute-batman`, lista con `initial-d`             | Sin error; la lista no cambia                                      |
| FAV-09 | Agregar un id vacío (EP)                  | `""`                                                 | Se rechaza. Hoy `FavoritesServices.add` no valida: posible defecto |
| FAV-10 | Paginación (BVA)                          | 1, 4, 5, 8 y 9 favoritos                             | 1, 1, 2, 2 y 3 páginas (`favoritos/paginacion.csv`)                |
| FAV-11 | Quitar el último de la última página (ST) | 5 favoritos, en la página 2                          | La vista vuelve a la página 1                                      |
| FAV-12 | Búsqueda en favoritos (EP)                | Sin coincidencias, solo espacios, sin acentos        | Ver `favoritos/busqueda.csv`                                       |
| FAV-13 | Cambiar el criterio de búsqueda (ST)      | En la página 3                                       | Vuelve a la página 1                                               |
| FAV-14 | Falla al cargar el catálogo (Error)       | API apagada                                          | Mensaje de error y botón para reintentar                           |
| NAV-06 | Resto de la tabla de decisión (DT)        | Visitante, `publisher` y `admin` en rutas protegidas | Ver `favoritos/rutas-por-rol.csv`                                  |
| NAV-07 | `returnUrl` con ruta anidada (EP)         | Visitante en `/panel/comics/nuevo`                   | `/login?returnUrl=%2Fpanel%2Fcomics%2Fnuevo`                       |
| NAV-08 | Ruta protegida con `roles: []` (BVA)      | Con y sin sesión                                     | Con sesión entra; sin sesión va al login                           |
| NAV-09 | Rol sin token (BVA)                       | `role = reader`, `token = ""`                        | Redirige al login                                                  |
| NAV-10 | `pendingChangesGuard` (EP)                | Formulario sin cambios y con cambios                 | Sale sin preguntar / pide confirmación (E2E en PAN-08, M4)         |
| NAV-11 | Mayúsculas distintas (EP)                 | `/Favoritos`                                         | Página 404                                                         |
| NAV-12 | Ruta inexistente dentro del panel (DT)    | `/panel/xyz` sin sesión y como `admin`               | Login con `returnUrl` / página 404                                 |
| NAV-13 | Enlaces de las páginas de error (EP)      | "Volver al catálogo" en 403 y 404                    | Navega a `/catalogo`                                               |
| NAV-14 | Rutas públicas sin sesión (EP)            | `/`, `/catalogo`, detalle y lector                   | Se muestran sin redirigir                                          |

El caso del cómic inexistente es DET-02 (M3).

## Posibles defectos a confirmar al ejecutar

| Defecto                                                                                        | Caso   | Severidad propuesta |
| ---------------------------------------------------------------------------------------------- | ------ | ------------------- |
| La ruta `**` está comentada: una URL inexistente no muestra el 404 (ya registrado como KAN-27) | NAV-01 | Alta                |
| `Heart` no revisa la sesión: el visitante puede marcar favoritos                               | FAV-02 | Media               |
| `FavoritesServices.add("")` acepta un id vacío                                                 | FAV-09 | Baja                |

Salen de leer el código; ninguno se ha ejecutado todavía.
