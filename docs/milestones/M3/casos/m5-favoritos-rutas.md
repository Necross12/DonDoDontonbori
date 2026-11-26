# Casos de caja negra — M5 · Favoritos, rutas protegidas, 404 y tiempo real

Responsable: Rogelio Sosa · Ticket: KAN-69 (subtarea KAN-81, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado.

## Casos planeados

- [x] **FAV-01** (EP, Alta; RF-07): Con sesión, agregar un cómic a favoritos → aparece en la lista en 1 s o menos
- [x] **FAV-02** (EP, Alta; RF-07): Sin sesión, agregar a favoritos → invita a iniciar sesión y no cambia nada
- [ ] **FAV-03** (EP, Media; RF-07): Agregar el mismo cómic dos veces → una sola entrada
- [ ] **FAV-04** (ST, Alta; RF-07): Los favoritos se mantienen al recargar y al cerrar y abrir sesión
- [x] **FAV-05** (BVA, Media; RF-07): Lista con 0 favoritos → estado vacío; quitar el único favorito → vuelve al estado vacío
- [ ] **FAV-06** (EP, Alta; RF-07, RNF-06): `GET /favorites` sin token → 401
- [ ] **FAV-07** (ST, Media; RF-07): Quitar un favorito → sale de la lista y los demás se conservan
- [ ] **FAV-08** (EP, Baja; RF-07): Quitar un cómic que no es favorito → sin error y la lista no cambia
- [ ] **FAV-09** (EP, Baja; RF-07): Agregar un id vacío o un cómic que no existe → se rechaza y no se guarda
- [x] **NAV-01** (EP, Media; KAN-27): Ruta inexistente `/xyz` → página 404
- [x] **NAV-02** (DT, Alta; RNF-06): Lector entra a `/panel` → se redirige a `/acceso-denegado`
- [x] **NAV-03** (EP, Alta; RF-07, RNF-06): Sin sesión entra a `/favoritos` → `/login?returnUrl=/favoritos`; al iniciar sesión vuelve a `/favoritos`
- [ ] **NAV-04** (EP, Baja; RF-01): Con sesión entra a `/login` o `/registro` → se redirige (guestGuard)
- [ ] **NAV-05** (DT, Media; RNF-06): Directiva `hasRole`: muestra u oculta cada acción según el rol
- [ ] **NAV-14** (EP, Media; RNF-06): Sin sesión, `/`, `/catalogo`, detalle y lector → se muestran sin redirigir
- [ ] **RT-01** (ST, Alta; RF-09): Publicador sube un capítulo en la ventana A → la ventana B, de otro usuario, muestra el aviso sin recargar
- [ ] **RT-02** (ST, Media; RF-09): Se detiene la API → indicador "Reconectando"; al volver → "Conectado" y la lista se resincroniza
- [ ] **RT-03** (ST, Media; RF-09, RF-02): Cerrar sesión → la conexión de Socket.IO se cierra
- [ ] **RT-04** (EP, Alta; RF-09, RNF-06): Conexión al socket sin token o con token inválido → se rechaza con "Necesitas iniciar sesión."
- [ ] **RT-05** (DT, Media; RF-09): El aviso de nuevo capítulo solo llega a quien tiene el cómic en favoritos (RN-08)
- [ ] **RT-06** (EP, Media; RF-09): Navegar varias veces entre vistas → cada evento llega una sola vez (sin listeners duplicados)

## Particiones y valores límite

| Entrada            | Clases válidas                              | Clases inválidas o especiales                            | Casos                          |
| ------------------ | ------------------------------------------- | -------------------------------------------------------- | ------------------------------ |
| Usuario            | Registrado (`reader`, `publisher`, `admin`) | Anónimo                                                  | FAV-01, FAV-02                 |
| Favorito           | Nuevo                                       | Repetido; quitar uno que no está; id vacío o inexistente | FAV-01, FAV-03, FAV-08, FAV-09 |
| Ruta               | Pública                                     | Privada, restringida e inexistente                       | NAV-14, NAV-03, NAV-02, NAV-01 |
| Tamaño de la lista | 0 y 1 (límite inferior)                     | —                                                        | FAV-05                         |

## Resultados de ejecución

Pruebas Jest ejecutadas en local sobre `test/KAN-82-unitarias-favoritos` (commit `ffa3b6d`); el entorno de CI (KAN-63) aún no las corre. La matriz de trazabilidad queda pendiente de actualizar.

| Caso   | Estado | Ejecutado por / fecha / entorno   | Evidencia                   |
| ------ | ------ | --------------------------------- | --------------------------- |
| FAV-03 | Pasa   | Rogelio Sosa / 2026-11-26 / Local | `docs/evidencia/FAV-03.txt` |
| FAV-06 | Pasa   | Rogelio Sosa / 2026-11-26 / Local | `docs/evidencia/FAV-06.txt` |
| NAV-04 | Pasa   | Rogelio Sosa / 2026-11-26 / Local | `docs/evidencia/NAV-04.txt` |
| NAV-05 | Pasa   | Rogelio Sosa / 2026-11-26 / Local | `docs/evidencia/NAV-05.txt` |
| RT-05  | Pasa   | Rogelio Sosa / 2026-11-26 / Local | `docs/evidencia/RT-05.txt`  |

## Casos detallados

### FAV-01: Agregar un cómic a favoritos con sesión

| Campo                | Valor                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------ |
| Requerimiento        | RF-07 (desarrollo: KAN-13)                                                                 |
| Módulo / responsable | M5 – Rogelio Sosa                                                                          |
| Técnica              | EP                                                                                         |
| Nivel                | Unitaria, E2E                                                                              |
| Prioridad            | Alta                                                                                       |
| Archivo de prueba    | `test/unit/navegacion/favorites-service.unit.ts`, `test/e2e/navegacion/navegacion.feature` |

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

**Resultado obtenido:** la parte unitaria pasa (2026-11-26, local, commit `ffa3b6d`). Falta la E2E y medir el límite de 1 s.
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/FAV-01.png`
**Defecto:** —

### FAV-02: Un visitante intenta agregar un favorito

| Campo                | Valor                                    |
| -------------------- | ---------------------------------------- |
| Requerimiento        | RF-07 (desarrollo: KAN-13)               |
| Módulo / responsable | M5 – Rogelio Sosa                        |
| Técnica              | EP                                       |
| Nivel                | E2E                                      |
| Prioridad            | Alta                                     |
| Archivo de prueba    | `test/e2e/navegacion/navegacion.feature` |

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

### FAV-05: Lista con 0 favoritos y al quitar el único favorito

| Campo                | Valor                                         |
| -------------------- | --------------------------------------------- |
| Requerimiento        | RF-07 (desarrollo: KAN-13)                    |
| Módulo / responsable | M5 – Rogelio Sosa                             |
| Técnica              | BVA                                           |
| Nivel                | Unitaria                                      |
| Prioridad            | Media                                         |
| Archivo de prueba    | `test/unit/navegacion/favorites-view.unit.ts` |

**Precondiciones**

- Sesión como lector y catálogo cargado.

**Datos de prueba**

| Campo     | Valor | Por qué (clase o límite) |
| --------- | ----- | ------------------------ |
| Favoritos | 0     | Límite inferior          |
| Favoritos | 1     | Límite inferior + 1      |

Archivo de datos: `test/fixtures/usuarios.json`, `test/fixtures/comics.json`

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

### NAV-01: Una ruta inexistente muestra la página 404

| Campo                | Valor                                    |
| -------------------- | ---------------------------------------- |
| Requerimiento        | — (desarrollo: KAN-27)                   |
| Módulo / responsable | M5 – Rogelio Sosa                        |
| Técnica              | EP                                       |
| Nivel                | E2E                                      |
| Prioridad            | Media                                    |
| Archivo de prueba    | `test/e2e/navegacion/navegacion.feature` |

**Precondiciones**

- La aplicación web está levantada.

**Datos de prueba**

| Campo | Valor  | Por qué (clase o límite)          |
| ----- | ------ | --------------------------------- |
| URL   | `/xyz` | Clase inválida: ruta no declarada |

Archivo de datos: no aplica (la URL está en la tabla)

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

| Campo                | Valor                                           |
| -------------------- | ----------------------------------------------- |
| Requerimiento        | RNF-06                                          |
| Módulo / responsable | M5 – Rogelio Sosa                               |
| Técnica              | DT                                              |
| Nivel                | Unitaria, E2E                                   |
| Prioridad            | Alta                                            |
| Archivo de prueba    | `test/unit/navegacion/permission-guard.unit.ts` |

**Precondiciones**

- Sesión iniciada como lector.

**Datos de prueba**

| Campo | Valor    | Por qué (clase o límite)                 |
| ----- | -------- | ---------------------------------------- |
| Rol   | `reader` | Registrado sin permiso                   |
| Ruta  | `/panel` | Ruta restringida a `publisher` y `admin` |

Archivo de datos: `test/fixtures/usuarios.json`

**Pasos**

| #   | Acción              | Resultado esperado del paso           |
| --- | ------------------- | ------------------------------------- |
| 1   | Navegar a `/panel`  | El guard evalúa el rol                |
| 2   | Revisar la URL      | `/acceso-denegado`                    |
| 3   | Revisar la pantalla | Se ve el 403 con "Volver al catálogo" |

**Resultado esperado**

- El lector no entra al panel.

**Resultado obtenido:** la parte unitaria pasa: un lector en `/panel` va a `/acceso-denegado` (2026-11-26, local, commit `ffa3b6d`). Falta la E2E.
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/NAV-02.png`
**Defecto:** —

### NAV-03: Un visitante entra a `/favoritos` y vuelve tras iniciar sesión

| Campo                | Valor                                    |
| -------------------- | ---------------------------------------- |
| Requerimiento        | RF-07, RNF-06                            |
| Módulo / responsable | M5 – Rogelio Sosa                        |
| Técnica              | EP                                       |
| Nivel                | E2E                                      |
| Prioridad            | Alta                                     |
| Archivo de prueba    | `test/e2e/navegacion/navegacion.feature` |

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
