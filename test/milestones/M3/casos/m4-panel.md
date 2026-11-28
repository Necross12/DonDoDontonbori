# Casos de caja negra — M4 · Panel de cómics y tags

Responsable: Diego Gómez · Ticket: KAN-68 (subtarea KAN-79, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado. Incluye el **diagrama de transición de estados del cómic** (ongoing, paused, completed) para EST-01 a EST-03.

## Casos planeados

- [ ] **PAN-01** (EP, Alta; RF-10): Publicador crea un cómic válido → 201, estado "ongoing" y él como dueño
- [x] **PAN-02** (DT, Alta; RF-10, RNF-06): Publicador edita el cómic de otro publicador → 403
- [x] **PAN-03** (EP, Media; RF-14): Admin crea un tag con un nombre que ya existe → rechazo con mensaje claro
- [x] **PAN-04** (BVA, Alta; RF-10): Título de 2, 3, 80 y 81 caracteres → 400, 201, 201, 400
- [ ] **PAN-05** (BVA, Media; RF-10): Descripción de 19, 20, 500 y 501 caracteres → 400, 201, 201, 400
- [ ] **PAN-06** (BVA, Media; RF-10): 0, 1, 10 y 11 géneros → 400, 201, 201, 400
- [x] **PAN-07** (EP, Media; RF-10): Título con solo espacios → el formulario marca el error `blank` y no envía
- [ ] **PAN-08** (ST, Baja; RF-10): Salir del formulario con cambios sin guardar → pide confirmación; sin cambios no pregunta
- [x] **PAN-09** (BVA, Media; RF-10, RF-11): Portada de 0.7 MB, 1 MB y 5 MB → el límite debe ser el mismo en el formulario y en la API, con mensaje claro (hoy: formulario 5 MB, API 1 MB por cuerpo JSON)
- [ ] **PAN-10** (EP, Media; RF-10): Publicador crea un cómic sin portada → 400 y no se guarda
- [ ] **PAN-11** (DT, Alta; RF-10, RNF-06): Lector intenta crear un cómic (`POST /comics`) → 403 y no se guarda
- [x] **EST-01** (ST, Media; RF-12): Transiciones válidas del estado según RN-06 (ongoing → paused → ongoing → completed) → 200 y el catálogo muestra el estado nuevo
- [x] **EST-02** (ST, Media; RF-12): Transición no permitida por RN-06 o estado fuera del catálogo (`deleted`) → 400 y el estado no cambia
- [ ] **EST-03** (ST, Baja; RF-12): El estado se mantiene al recargar la página y al reiniciar la API
- [ ] **UP-01** (EP, Alta; RF-11): Imagen PNG de 1 MB → vista previa, progreso hasta 100 % y mensaje de éxito
- [ ] **UP-02** (EP, Alta; RF-11): Archivo `.txt` o `.exe` en modo imágenes → mensaje de tipo no permitido y no se envía
- [ ] **UP-03** (BVA, Alta; RF-11): Imagen de 8 MiB → se acepta; de 8 MiB + 1 byte → 413 "Cada imagen debe pesar máximo 8 MB."
- [ ] **UP-04** (ST, Media; RF-11): Cancelar la subida al 40 % → se detiene y se informa
- [ ] **UP-05** (DT, Alta; RF-11, RNF-06): Lector o publicador no dueño intenta eliminar un capítulo → 403 y mensaje claro
- [ ] **UP-06** (BVA, Media; RF-11): 80 imágenes en un capítulo → se acepta; 81 → rechazo
- [ ] **UP-07** (BVA, Media; RF-11): PDF de 50 MiB → se acepta; de 50 MiB + 1 byte → 413 "El PDF debe pesar máximo 50 MB."
- [ ] **UP-08** (EP, Baja; RF-11): PDF enviado al endpoint de imágenes → 400 "Solo se permiten imágenes JPEG, JPG o PNG."
- [ ] **UP-09** (BVA, Media; RF-11): Dos PDF en un mismo capítulo → 400 y el cómic sigue sin capítulos
- [ ] **UP-10** (EP, Media; RF-11): Subir un capítulo a un cómic que no existe → 404 "Cómic no encontrado."
- [ ] **RET-01** (DT, Alta; RF-13): Admin elimina un cómic con confirmación → desaparece del catálogo, también en otra ventana abierta
- [ ] **RET-02** (DT, Alta; RF-13, RNF-06): Publicador, aunque sea el dueño, intenta eliminar un cómic → 403
- [ ] **RET-03** (EP, Media; RF-13): Retiro lógico: el contenido retirado ya no se muestra, pero se guardan la fecha y el admin que lo retiró
- [ ] **TAG-01** (EP, Media; RF-14): Admin crea, renombra y elimina (con confirmación) un tag → 201, 200, 200
- [ ] **TAG-02** (BVA, Media; RF-14): Nombre de tag de 0, 1, 40 y 41 caracteres → 400, 201, 201, 400
- [ ] **TAG-03** (DT, Media; RF-14, RNF-06): Publicador o lector intenta crear un tag → 403

## Casos detallados

Ejecutados por Diego Gómez el 28 nov 2026 en Local (`npm run test:jest` y `npm run test:playwright`). La evidencia de cobertura queda en `docs/jest/cobertura/` y las capturas de E2E en `docs/capturas/playwright/` (en CI, artefactos `jest-coverage` y `playwright-report`).

### Diagrama de transición de estados del cómic (EST-01, EST-02)

El estado vive en `status` (`backend/src/models/comic.ts`). Un cómic nace en `ongoing` (PAN-01) y se cambia desde el selector "Estado" del formulario, que manda `PATCH /comics/:id` (solo el dueño o un admin). RN-06 no está escrita en el repositorio, así que el diagrama muestra **lo que hace el código hoy**: las seis transiciones entre los tres estados están permitidas.

**Transiciones inválidas** (las flechas que regresan al mismo estado): un valor fuera del catálogo responde 400, y un usuario que no es el dueño ni admin responde 403. En los dos casos el estado no cambia. Las dos flechas que salen de `completed` están marcadas como "por confirmar": si RN-06 prohíbe reabrir un cómic terminado, pasan a ser inválidas.

```mermaid
stateDiagram-v2
    [*] --> ongoing: POST /comics (201)
    ongoing --> paused: PATCH status=paused (200)
    paused --> ongoing: PATCH status=ongoing (200)
    ongoing --> completed: PATCH status=completed (200)
    paused --> completed: PATCH status=completed (200)
    completed --> ongoing: PATCH status=ongoing (200), por confirmar con RN-06
    completed --> paused: PATCH status=paused (200), por confirmar con RN-06
    ongoing --> ongoing: inválida, status fuera del catálogo (400) o no dueño (403)
    paused --> paused: inválida, status fuera del catálogo (400) o no dueño (403)
    completed --> completed: inválida, status fuera del catálogo (400) o no dueño (403)
    ongoing --> [*]: DELETE /comics/:id, solo admin (200)
    paused --> [*]: DELETE /comics/:id, solo admin (200)
    completed --> [*]: DELETE /comics/:id, solo admin (200)
```

| Estado actual | Evento (`PATCH status=`)      | Estado siguiente | Código | Prueba                                                   |
| ------------- | ----------------------------- | ---------------- | ------ | -------------------------------------------------------- |
| —             | `POST /comics`                | ongoing          | 201    | `editar-comic.test.ts` › PAN-01                          |
| ongoing       | paused                        | paused           | 200    | EST-01 (camino y tabla de transiciones)                  |
| paused        | ongoing                       | ongoing          | 200    | EST-01                                                   |
| ongoing       | completed                     | completed        | 200    | EST-01                                                   |
| paused        | completed                     | completed        | 200    | EST-01                                                   |
| completed     | ongoing / paused              | ongoing / paused | 200    | EST-01 (hoy permitido; pendiente de confirmar con RN-06) |
| cualquiera    | `deleted`, `published`, vacío | sin cambio       | 400    | EST-02                                                   |
| cualquiera    | (otro publicador)             | sin cambio       | 403    | EST-02                                                   |

Si RN-06 prohíbe reabrir un cómic `completed`, esas dos transiciones son un defecto: se registra en Jira y esas filas de la tabla de EST-01 pasan a esperar 400.

### Casos y requerimientos

| Requerimiento                         | Casos detallados en este archivo |
| ------------------------------------- | -------------------------------- |
| RF-10 Crear y editar cómics           | PAN-02, PAN-04, PAN-07, PAN-09   |
| RF-11 Subir portadas y capítulos      | PAN-09                           |
| RF-12 Cambiar el estado del cómic     | EST-01, EST-02                   |
| RF-14 Gestionar tags                  | PAN-03                           |
| RNF-06 Seguridad de acceso (401, 403) | PAN-02, EST-02                   |

### EST-01: Transiciones válidas del estado de publicación

| Campo                | Valor                                                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-12 (desarrollo: KAN-17)                                                                                                             |
| Módulo / responsable | M4 – Diego Gómez                                                                                                                       |
| Técnica              | ST                                                                                                                                     |
| Nivel                | Unitaria, Integración, E2E                                                                                                             |
| Prioridad            | Media                                                                                                                                  |
| Archivo de prueba    | `test/integracion/panel/editar-comic.test.ts`, `test/unitarias/panel/comic-form.test.ts`, `test/aceptacion/panel/panel-comics.test.ts` |

**Precondiciones**

- API con MongoDB en memoria; `publicador@dondo.test` creó "Cómic de Prueba", que nace en `ongoing`.
- La sesión es la del dueño del cómic (en E2E, la del admin).

**Datos de prueba**

| Secuencia de eventos                                  | Por qué                                             |
| ----------------------------------------------------- | --------------------------------------------------- |
| `paused` → `ongoing` → `completed`                    | Camino de RN-06 del plan (recorre los tres estados) |
| Las 6 parejas (desde, hacia) entre los tres estados   | Cobertura de todas las transiciones (0-switch)      |
| "En publicación" → "En pausa" en el selector "Estado" | La misma transición desde la pantalla               |

**Pasos**

| #   | Acción                                                                  | Resultado esperado del paso                                      |
| --- | ----------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1   | `GET /comics/comic-de-prueba`                                           | `status: "ongoing"`                                              |
| 2   | `PATCH` con `status: "paused"` y después `GET`                          | 200 y el `GET` muestra `paused`                                  |
| 3   | Repetir con `ongoing` y con `completed`                                 | 200 cada vez y el `GET` muestra el estado nuevo                  |
| 4   | Para cada pareja (desde, hacia), poner `desde` y mandar `PATCH` `hacia` | 200 y el estado guardado es `hacia`                              |
| 5   | En el panel, editar un cómic y elegir "En pausa" en "Estado"            | "Cómic actualizado correctamente." y la lista muestra "En pausa" |

**Resultado esperado:** cada transición válida responde 200 y el estado nuevo se ve en la API y en "Mis cómics".

**Resultado obtenido:** 200 en el camino y en las 6 parejas; la lista del panel muestra "En pausa" después de guardar.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Diego Gómez / 28 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest` (`Estado de publicación (EST)`) y captura `comic-en-pausa.png` de Playwright
**Defecto:** — (ver la observación 3 sobre RN-06)

### EST-02: Transiciones inválidas del estado de publicación

| Campo                | Valor                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-12, RNF-06 (desarrollo: KAN-17)                                                           |
| Módulo / responsable | M4 – Diego Gómez                                                                             |
| Técnica              | ST (con EP para los valores fuera del catálogo)                                              |
| Nivel                | Unitaria, Integración                                                                        |
| Prioridad            | Media                                                                                        |
| Archivo de prueba    | `test/integracion/panel/editar-comic.test.ts`, `test/unitarias/panel/esquemas-panel.test.ts` |

**Precondiciones:** "Cómic de Prueba" está en `ongoing` y su dueño es `publicador@dondo.test`.

**Datos de prueba**

| Evento                                    | Por qué (clase)                               | Esperado    |
| ----------------------------------------- | --------------------------------------------- | ----------- |
| `status: "deleted"`                       | Estado que no existe en el catálogo           | 400         |
| `status: "published"`                     | Otro nombre que no existe                     | 400         |
| `status: ""`                              | Vacío                                         | 400         |
| `status: "ONGOING"`                       | Estado válido con otras mayúsculas (unitaria) | rechazo     |
| `status: "completed"` como `publicador2@` | Transición válida, pero sin permiso           | 403         |
| `completed` → `ongoing` / `paused`        | Inválida solo si RN-06 lo prohíbe             | por definir |

**Pasos**

| #   | Acción                                                          | Resultado esperado del paso        |
| --- | --------------------------------------------------------------- | ---------------------------------- |
| 1   | Mandar `PATCH /comics/comic-de-prueba` con cada estado inválido | 400                                |
| 2   | Consultar el estado guardado                                    | Sigue en `ongoing`                 |
| 3   | Mandar `status: "completed"` con la sesión de `publicador2@`    | 403 y el estado sigue en `ongoing` |
| 4   | Validar `ONGOING` con `comicUpdateSchema`                       | No pasa                            |

**Resultado esperado:** ninguna transición inválida cambia el estado.

**Resultado obtenido:** 400 con los tres valores fuera del catálogo y 403 sin permiso; el estado se queda en `ongoing`. No se pudo probar la parte de RN-06 porque la regla no está escrita: hoy el backend deja reabrir un cómic `completed`.
**Estado:** Bloqueado (la parte de RN-06; el resto pasa)
**Ejecutado por / fecha / entorno:** Diego Gómez / 28 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`
**Defecto:** pendiente de que Diseño confirme RN-06 (observación 3)

### PAN-02: Publicador edita el cómic de otro publicador

| Campo                | Valor                                         |
| -------------------- | --------------------------------------------- |
| Requerimiento        | RF-10, RNF-06 (desarrollo: KAN-17)            |
| Módulo / responsable | M4 – Diego Gómez                              |
| Técnica              | DT                                            |
| Nivel                | Integración                                   |
| Prioridad            | Alta                                          |
| Archivo de prueba    | `test/integracion/panel/editar-comic.test.ts` |

**Precondiciones**

- API con MongoDB en memoria y las cuentas `publicador@`, `publicador2@`, `lector@` y `admin@dondo.test`.
- `publicador@dondo.test` creó "Cómic de Prueba" con `POST /comics` (es el dueño).

**Tabla de decisión** (`PATCH /comics/comic-de-prueba`)

| Regla               | 1   | 2      | 3         | 4         | 5     |
| ------------------- | --- | ------ | --------- | --------- | ----- |
| Tiene sesión        | No  | Sí     | Sí        | Sí        | Sí    |
| Rol                 | —   | reader | publisher | publisher | admin |
| Es el dueño         | —   | No     | No        | Sí        | No    |
| **Código esperado** | 401 | 403    | 403       | 200       | 200   |
| ¿Se guarda?         | No  | No     | No        | Sí        | Sí    |

**Pasos**

| #   | Acción                                                                                | Resultado esperado del paso                                   |
| --- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Enviar `PATCH /comics/comic-de-prueba` con `{ title: "Cambio…" }` como `publicador2@` | 403 "No tienes permiso para realizar esta acción."            |
| 2   | Consultar el cómic en la base                                                         | El título sigue siendo "Cómic de Prueba"                      |
| 3   | Repetir con las reglas 1, 2, 4 y 5                                                    | 401, 403, 200 y 200; el dueño no cambia cuando edita el admin |

**Resultado esperado:** solo el dueño o un admin editan; el resto recibe 401 o 403 y no se guarda nada.

**Resultado obtenido:** 401, 403, 403, 200 y 200, como en la tabla; el título no cambia en las reglas 1 a 3.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Diego Gómez / 28 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest` (`Editar un cómic (PATCH /comics/:id)`)
**Defecto:** —

### PAN-03: Admin crea un tag con un nombre que ya existe

| Campo                | Valor                                                                              |
| -------------------- | ---------------------------------------------------------------------------------- |
| Requerimiento        | RF-14 (desarrollo: KAN-16)                                                         |
| Módulo / responsable | M4 – Diego Gómez                                                                   |
| Técnica              | EP                                                                                 |
| Nivel                | Integración, Unitaria                                                              |
| Prioridad            | Media                                                                              |
| Archivo de prueba    | `test/integracion/panel/tags.test.ts`, `test/unitarias/panel/tag-services.test.ts` |

**Precondiciones:** existe el tag "Acción"; sesión de `admin@dondo.test`.

**Datos de prueba**

| name     | Por qué (clase)                                                    |
| -------- | ------------------------------------------------------------------ |
| `Acción` | Igual al existente                                                 |
| `acción` | Solo cambia la mayúscula                                           |
| `ACCION` | Mayúsculas y sin acento (el índice usa collation `es`, strength 1) |

**Pasos**

| #   | Acción                                                                     | Resultado esperado del paso                                                |
| --- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | `POST /tags` con cada nombre de la tabla                                   | 409 `{ success: false, message: "Ya existe un registro con esos datos." }` |
| 2   | Contar los tags                                                            | Sigue habiendo 1                                                           |
| 3   | Renombrar "Drama" a "Acción" (`PATCH`)                                     | 409 y "Drama" no cambia                                                    |
| 4   | En el frontend, `TagServices.create('acción')` con la API respondiendo 409 | La promesa se rechaza con el error y la lista no cambia                    |

**Resultado esperado:** rechazo con 409 y un mensaje; no se duplica el tag.

**Resultado obtenido:** 409 en los tres nombres y al renombrar; la lista no cambia. El mensaje es el genérico del `errorHandler` ("Ya existe un registro con esos datos.") y no menciona que se trata de un tag.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Diego Gómez / 28 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`
**Defecto:** — (mejora opcional: un mensaje como "Ya existe un tag con ese nombre.")

### PAN-04: Título vacío, mínimo y máximo

| Campo                | Valor                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-10 (desarrollo: KAN-17)                                                                    |
| Módulo / responsable | M4 – Diego Gómez                                                                              |
| Técnica              | BVA (y EP para el vacío)                                                                      |
| Nivel                | Unitaria, Integración                                                                         |
| Prioridad            | Alta                                                                                          |
| Archivo de prueba    | `test/unitarias/panel/esquemas-panel.test.ts`, `test/integracion/panel/limites-comic.test.ts` |

**Precondiciones:** sesión de `publicador@dondo.test`; el resto de los campos del cómic son válidos.

**Datos de prueba**

| Título        | Por qué (clase o límite)      | Esperado                      |
| ------------- | ----------------------------- | ----------------------------- |
| (no se envía) | Vacío (clase inválida)        | 400                           |
| 2 caracteres  | Mínimo − 1                    | 400                           |
| 3 caracteres  | Mínimo                        | 201                           |
| 80 caracteres | Máximo                        | 201                           |
| 81 caracteres | Máximo + 1                    | 400                           |
| `¿¿¡¡??`      | 6 caracteres sin slug posible | 400 "El título no es válido." |

Archivos de datos: `test/unitarias/panel/datos/esquemas-panel.csv`, `test/integracion/panel/datos/comic-limites.csv` y, para el vacío, `test/integracion/comics/datos/crear-comic.csv`.

**Pasos**

| #   | Acción                                          | Resultado esperado del paso       |
| --- | ----------------------------------------------- | --------------------------------- |
| 1   | Validar cada título con `comicInputSchema`      | Válido solo con 3 y 80 caracteres |
| 2   | Enviar `POST /comics` con cada título           | Los códigos de la tabla           |
| 3   | Contar los cómics cuando la respuesta no es 201 | 0: no se guarda nada              |

**Resultado obtenido:** coincide con la tabla en los dos niveles.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Diego Gómez / 28 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`
**Defecto:** —

### PAN-07: Título con solo espacios en el formulario

| Campo                | Valor                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------- |
| Requerimiento        | RF-10 (desarrollo: KAN-17)                                                            |
| Módulo / responsable | M4 – Diego Gómez                                                                      |
| Técnica              | EP                                                                                    |
| Nivel                | Unitaria                                                                              |
| Prioridad            | Media                                                                                 |
| Archivo de prueba    | `test/unitarias/panel/comic-form.test.ts`, `test/unitarias/panel/validadores.test.ts` |

**Datos de prueba:** `"   "` (clase inválida: solo espacios), `""` (lo revisa `required`) y `"Ben 10"` (válida). Archivo: `test/unitarias/panel/datos/validadores-texto.csv`.

**Pasos**

| #   | Acción                                                  | Resultado esperado del paso                                            |
| --- | ------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | Llenar el formulario con datos válidos y título `"   "` | El control `title` tiene el error `blank`                              |
| 2   | Enviar                                                  | No se llama a `ComicStore.create`; aviso "Revisa los campos marcados." |

**Resultado obtenido:** como se esperaba; `notBlank` y `noBlank` dan `blank`, y el esquema del backend también lo rechaza porque recorta los espacios antes de contar.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Diego Gómez / 28 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`
**Defecto:** —

### PAN-09: Portada inválida o demasiado grande

| Campo                | Valor                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-10, RF-11 (desarrollo: KAN-17, KAN-26)                                                                                             |
| Módulo / responsable | M4 – Diego Gómez                                                                                                                      |
| Técnica              | BVA y EP                                                                                                                              |
| Nivel                | Unitaria, Integración                                                                                                                 |
| Prioridad            | Media                                                                                                                                 |
| Archivo de prueba    | `test/unitarias/panel/validadores.test.ts`, `test/unitarias/panel/comic-form.test.ts`, `test/integracion/panel/limites-comic.test.ts` |

**Precondiciones:** sesión de publicador. El formulario revisa el archivo original (`coverFile`: máximo 5 MB y tipo `image/*`), lo reduce a 600 px en JPEG y lo manda en base64. La API acepta hasta 1 000 000 caracteres en `cover` y cuerpos JSON de hasta 1 MB.

**Datos de prueba**

| Entrada                         | Nivel       | Por qué                           | Esperado                                        |
| ------------------------------- | ----------- | --------------------------------- | ----------------------------------------------- |
| `text/plain`, `application/pdf` | Unitaria    | Tipo no permitido                 | `coverType`                                     |
| Imagen de 5 MB exactos          | Unitaria    | Máximo del formulario             | válido                                          |
| Imagen de 5 MB + 1 byte         | Unitaria    | Máximo + 1                        | `coverSize`                                     |
| 749 982 bytes en base64         | Integración | Lo más grande que cabe en `cover` | 201                                             |
| 749 983 bytes en base64         | Integración | Ya no cabe                        | 400                                             |
| 1 MB y 5 MB en base64           | Integración | El cuerpo pasa de 1 MB            | 413 "El contenido enviado es demasiado grande." |

**Resultado obtenido:** todos los códigos coinciden. El límite **no es el mismo** en el formulario (5 MB del archivo original) y en la API (unos 732 KB de imagen ya reducida). En el uso normal no se nota porque el formulario reduce la imagen antes de enviarla, pero el caso pide que sean iguales (riesgo R-04 del plan de pruebas).
**Estado:** Falla
**Ejecutado por / fecha / entorno:** Diego Gómez / 28 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`
**Defecto:** registrar en Jira: "El límite de la portada del formulario (5 MB) no coincide con el de la API (1 000 000 caracteres / 1 MB)".

## Defectos y observaciones

| #   | Descripción                                                                                                                                                                                              | Caso           | Severidad sugerida |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------ |
| 1   | `DEFAULT_COVER` (`src/app/shared/models/comic.ts`) apunta a `/recursos/portada-default.jpg`, pero el archivo es `public/recursos/portada-default.png`: los cómics sin portada se ven con la imagen rota. | PAN-10, E2E    | Media              |
| 2   | El límite de la portada del formulario (5 MB) no coincide con el de la API (1 000 000 caracteres en `cover`, cuerpo de 1 MB).                                                                            | PAN-09         | Baja               |
| 3   | RN-06 no está documentada en el repositorio y el backend permite todas las transiciones de estado, también reabrir un cómic `completed`. Hay que confirmar la regla con Diseño.                          | EST-01, EST-02 | Por definir        |
| 4   | La API acepta un cómic sin dibujantes, pero el formulario exige al menos uno: un cómic así no se puede volver a guardar desde "Editar" sin agregarlo.                                                    | PAN-01         | Baja               |
| 5   | (Mejora) Un tag duplicado responde con el mensaje genérico "Ya existe un registro con esos datos."                                                                                                       | PAN-03         | Trivial            |
