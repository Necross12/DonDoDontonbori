# Casos de caja negra — M3 · Detalle y lector

Responsable: Carlos Olmedo · Ticket: KAN-67 (subtareas KAN-77, KAN-78, KAN-87 y KAN-88)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado.

## Casos planeados

- [x] **DET-01** (EP, Alta; RF-04): Detalle de un cómic existente → portada, nombre, sinopsis, editorial, escritor, dibujante, géneros, estado y capítulos
- [x] **DET-02** (EP, Alta; RF-04): Cómic inexistente (`/comics/no-existe`) → página 404
- [x] **DET-03** (EP, Alta; RF-04): Capítulos guardados como 3, 1, 2 → se muestran 1, 2, 3
- [x] **DET-04** (BVA, Media; RF-04): Cómic con 0 capítulos → estado vacío, sin error
- [x] **DET-05** (EP, Alta; RF-04): `GET /comics/:id` con id inexistente o retirado → 404 "Cómic no encontrado."; la UI muestra ese mensaje sin "Reintentar"
- [ ] **DET-06** (EP, Media; RF-04): Mapper: DTO completo → modelo de dominio correcto; capítulo sin `fileName` ni `size` → se muestra "—"
- [x] **DET-07** (Error, Baja; RF-04): La portada del detalle no carga → aviso "No se pudo cargar la portada." y el resto del detalle se sigue viendo _(caso nuevo)_
- [x] **LEC-01** (BVA, Alta; RF-05): Último capítulo (Initial D, cap. 18) → no hay botón "siguiente"
- [x] **LEC-02** (BVA, Media; RF-05): Primer capítulo → no hay botón "anterior"
- [x] **LEC-03** (EP, Media; RF-05): Capítulo inexistente (Initial D, cap. 19) → mensaje de no encontrado
- [ ] **LEC-04** (Error, Media; RF-05): Una página no carga → "Reintentar cargar imagen" en esa página y las demás se siguen viendo
- [ ] **LEC-05** (EP, Media; RF-05, RNF-01): Al abrir el capítulo solo se piden las primeras páginas; las demás se cargan al desplazarse
- [x] **LEC-06** (EP, Alta; RF-05): Abrir un capítulo en PDF → el visor muestra el documento
- [ ] **LEC-07** (EP, Baja; RF-05): La barra del lector muestra la etiqueta del capítulo actual una sola vez _(caso nuevo)_
- [ ] **PRG-01** (ST, Media; RF-06): Con sesión, abrir un capítulo → queda leído una sola vez (abrirlo otra vez no duplica el registro)
- [ ] **PRG-02** (EP, Media; RF-06): Sin sesión, abrir un capítulo → no se crea ningún registro
- [ ] **PRG-03** (ST, Baja; RF-06): Sin conexión al abrir un capítulo → el progreso queda pendiente y se envía al reconectar

**Bloqueados:** LEC-04 y LEC-05 dependen de la carga diferida por páginas (KAN-11, en curso) y PRG-01 a PRG-03 del progreso de lectura (KAN-12, sin avance en el código). Quedan como `it.todo` en `test/integracion/lector/lector.test.ts` y se cuentan como _Bloqueado_, no como fallados.

## Casos detallados

Ejecutados el 29 nov 2026 en Local con `npm run test:jest` y `npm run test:playwright` (mismos comandos que CI). La cobertura queda en `docs/jest/cobertura/` y las capturas de E2E en `docs/capturas/playwright/` (en CI, artefactos `jest-coverage` y `playwright-report`).

**Dónde está cada nivel**

| Nivel       | Archivo                                                                                                           | Datos                                                                   |
| ----------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Unitaria    | `test/unitarias/lector/` (`modelos`, `comic-mapper`, `detalle`, `lector` y `componentes-capitulo`)                | `test/unitarias/lector/datos/*.csv`, `comics-dto.json`                  |
| Integración | `test/integracion/lector/lector.test.ts`                                                                          | `test/integracion/lector/datos/*.csv` y `test/compartido/datos/`        |
| E2E         | `test/aceptacion/lector/lectura.feature` + `pasos/` y los Page Objects `paginas/detail-page.ts`, `reader-page.ts` | `test/compartido/datos/` (los carga `test/compartido/entorno-local.ts`) |

Las pruebas de un defecto abierto usan `it.failing` (Jest) o `@fail` (playwright-bdd): pasan mientras el defecto siga y fallan cuando se corrija, para quitar la marca y dejarlas como regresión.

### DET-01: Detalle de un cómic existente

| Campo                | Valor                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-04 (desarrollo: KAN-10)                                                                                                  |
| Módulo / responsable | M3 – Carlos Olmedo                                                                                                          |
| Técnica              | EP (clase válida: cómic que existe)                                                                                         |
| Nivel                | Unitaria, Integración, E2E                                                                                                  |
| Prioridad            | Alta                                                                                                                        |
| Archivo de prueba    | `test/unitarias/lector/detalle.test.ts`, `test/integracion/lector/lector.test.ts`, `test/aceptacion/lector/lectura.feature` |

**Precondiciones:** la API tiene los cómics de `test/compartido/datos/comics.csv`; no hace falta sesión.

**Datos de prueba**

| Cómic             | Por qué (clase o límite)                                   | Esperado                                                        |
| ----------------- | ---------------------------------------------------------- | --------------------------------------------------------------- |
| `initial-d`       | 18 capítulos; la misma persona es escritor y dibujante     | 200; "Kodansha", "En publicación", del "Capítulo 01" al "18"    |
| `ben-10-dynamite` | Estado `completed`                                         | 200; "Finalizado"                                               |
| `absolute-batman` | Un escritor y un dibujante distintos; capítulo de imágenes | "Escritor", "Dibujante" y "Géneros" en singular/plural correcto |
| `varios-autores`  | 2 escritores, 2 dibujantes y 1 género (límite del plural)  | "Escritores", "Dibujantes", "Género"                            |

Archivos de datos: `test/compartido/datos/comics.csv`, `capitulos.csv` y `test/unitarias/lector/datos/comics-dto.json`.

**Pasos**

| #   | Acción                                    | Resultado esperado del paso                                               |
| --- | ----------------------------------------- | ------------------------------------------------------------------------- |
| 1   | `GET /comics/:id` de cada cómic           | 200 con todos los campos del CSV, `chapters` con `type: 'pdf'`, sin `_id` |
| 2   | Abrir `/comics/initial-d` en el navegador | Título, portada que sí se descarga (`naturalWidth > 0`) y sinopsis        |
| 3   | Revisar la ficha y la lista de capítulos  | Editorial, estado, personas, géneros y 18 capítulos con enlace al lector  |

**Resultado obtenido:** coincide en los tres niveles.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`; captura del escenario "DET-01 ver el detalle de un cómic"
**Defecto:** —

### DET-02: Cómic inexistente → página 404

| Campo                | Valor                                              |
| -------------------- | -------------------------------------------------- |
| Requerimiento        | RF-04 (desarrollo: KAN-27)                         |
| Módulo / responsable | M3 – Carlos Olmedo                                 |
| Técnica              | EP (clase inválida: id que no existe)              |
| Nivel                | E2E                                                |
| Prioridad            | Alta                                               |
| Archivo de prueba    | `test/aceptacion/lector/lectura.feature` (`@fail`) |

**Precondiciones:** ningún cómic tiene el id `no-existe`.

**Pasos**

| #   | Acción                    | Resultado esperado del paso                 |
| --- | ------------------------- | ------------------------------------------- |
| 1   | Abrir `/comics/no-existe` | La API responde 404                         |
| 2   | Revisar la página         | Se muestra la página 404 (encabezado "404") |

**Resultado obtenido:** el detalle muestra "Cómic no encontrado." con el enlace "Volver a la lista", pero no la página 404: la ruta comodín `**` sigue comentada en `src/app/app.routes.ts` y el detalle no redirige a `NotFound`.
**Estado:** Falla
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** escenario "DET-02 un cómic que no existe muestra la página 404" (falla esperada)
**Defecto:** KAN-27 (en curso, Gonzalo Celis)

### DET-03: Capítulos guardados en desorden

| Campo                | Valor                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-04, RN-07 (desarrollo: KAN-93)                                                                   |
| Módulo / responsable | M3 – Carlos Olmedo                                                                                  |
| Técnica              | EP (clase: capítulos que no vienen ordenados)                                                       |
| Nivel                | Unitaria, Integración                                                                               |
| Prioridad            | Alta                                                                                                |
| Archivo de prueba    | `test/unitarias/lector/detalle.test.ts`, `lector.test.ts`, `test/integracion/lector/lector.test.ts` |

**Precondiciones:** un cómic con los capítulos guardados como 3, 1, 2 (pasa, por ejemplo, al reordenarlos desde el panel).

**Datos de prueba:** DTO `desordenado` de `test/unitarias/lector/datos/comics-dto.json`.

**Pasos**

| #   | Acción                           | Resultado esperado del paso                     |
| --- | -------------------------------- | ----------------------------------------------- |
| 1   | `GET /comics/desordenado`        | La API entrega el orden guardado: 3, 1, 2       |
| 2   | Abrir el detalle                 | La lista muestra Capítulo 01, 02 y 03           |
| 3   | Abrir el capítulo 1 en el lector | Sin "Anterior"; "Siguiente" lleva al capítulo 2 |

**Resultado obtenido:** el paso 1 coincide. En los pasos 2 y 3 el detalle muestra 03, 01, 02 y desde el capítulo 1 "Anterior" lleva al 3: ni el mapper, ni el detalle, ni el lector ordenan por número.
**Estado:** Falla
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** `it.failing` "DET-03 capítulos guardados como 3, 1, 2…" y "LEC-02 con capítulos guardados como 3, 1, 2…"
**Defecto:** KAN-93 (en _Revisar_, todavía no está en `main`). Hay que confirmar con Diseño qué manda si el panel permite un orden manual (`PATCH /comics/:id/capitulos/orden`).

### DET-04: Cómic con 0 capítulos

| Campo                | Valor                                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-04 (desarrollo: KAN-10)                                                                                |
| Módulo / responsable | M3 – Carlos Olmedo                                                                                        |
| Técnica              | BVA (mínimo de capítulos: 0)                                                                              |
| Nivel                | Unitaria, Integración                                                                                     |
| Prioridad            | Media                                                                                                     |
| Archivo de prueba    | `test/unitarias/lector/detalle.test.ts`, `comic-mapper.test.ts`, `test/integracion/lector/lector.test.ts` |

**Datos de prueba**

| Entrada                                    | Por qué (clase o límite)            | Esperado                                                         |
| ------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------- |
| Cómic con `chapters: []`                   | 0 capítulos (límite inferior)       | 200 con `chapters: []`; "Este cómic todavía no tiene capítulos." |
| DTO sin `chapters`, `genres` ni `involved` | Campos que no vienen (datos viejos) | Listas vacías y estado "En publicación"; sin error               |
| Absolute Batman (capítulos 1 y 2)          | 1 o más capítulos (clase válida)    | Se listan los capítulos                                          |

**Resultado obtenido:** coincide; no aparece ninguna alerta de error.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`
**Defecto:** —

### DET-05: Id inexistente o cómic retirado en la API

| Campo                | Valor                                                                             |
| -------------------- | --------------------------------------------------------------------------------- |
| Requerimiento        | RF-04, RF-13 (desarrollo: KAN-10, KAN-18)                                         |
| Módulo / responsable | M3 – Carlos Olmedo                                                                |
| Técnica              | EP (clases inválidas: id que no existe y cómic retirado)                          |
| Nivel                | Unitaria, Integración                                                             |
| Prioridad            | Alta                                                                              |
| Archivo de prueba    | `test/integracion/lector/lector.test.ts`, `test/unitarias/lector/detalle.test.ts` |

**Datos de prueba**

| Id                                             | Por qué (clase o límite)     | Esperado                                                  |
| ---------------------------------------------- | ---------------------------- | --------------------------------------------------------- |
| `no-existe`                                    | Id inventado                 | 404 `{ success: false, message: 'Cómic no encontrado.' }` |
| `Initial-D`                                    | El slug distingue mayúsculas | 404                                                       |
| `initial-d-2`                                  | Parecido a uno que sí existe | 404                                                       |
| `initial%20d`                                  | Espacio codificado           | 404                                                       |
| `initial-d` después de que el admin lo elimina | Cómic retirado               | 200 antes, 404 después                                    |

Archivo de datos: `test/integracion/lector/datos/ids-inexistentes.csv`

**Resultado obtenido:** coincide. En la interfaz el detalle y el lector muestran "Cómic no encontrado." sin "Reintentar" y con el enlace al catálogo. La matriz decía "No encontramos el recurso solicitado." (mensaje genérico del 404); la página usa el suyo, que es más claro, así que se corrigió el caso.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`
**Defecto:** —

### DET-07: La portada del detalle no carga

| Campo                | Valor                                                  |
| -------------------- | ------------------------------------------------------ |
| Requerimiento        | RF-04 (desarrollo: KAN-10)                             |
| Módulo / responsable | M3 – Carlos Olmedo                                     |
| Técnica              | Error (imagen que no carga)                            |
| Nivel                | Unitaria                                               |
| Prioridad            | Baja                                                   |
| Archivo de prueba    | `test/unitarias/lector/detalle.test.ts` (`it.failing`) |

**Precondiciones:** el cómic existe, pero su portada no se puede descargar (URL rota o S3 caído).

**Pasos**

| #   | Acción                               | Resultado esperado del paso                                                        |
| --- | ------------------------------------ | ---------------------------------------------------------------------------------- |
| 1   | Abrir el detalle de Absolute Batman  | Se muestra el detalle                                                              |
| 2   | La imagen de portada dispara `error` | Aviso "No se pudo cargar la portada." (como en el catálogo) y el resto sigue igual |

**Resultado obtenido:** el resto del detalle se sigue viendo, pero no hay ningún aviso: `detail.html` no escucha el evento `error` de la portada y queda el icono de imagen rota. La tarjeta del catálogo (`comic-card`) sí lo maneja.
**Estado:** Falla
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** `it.failing` "DET-07 si la portada no carga se avisa…"
**Defecto:** por registrar en Jira (ver la tabla de defectos)

### LEC-01, LEC-02 y LEC-03: Primer, último y capítulos fuera de rango

| Campo                | Valor                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-05 (desarrollo: KAN-11)                                                                                             |
| Módulo / responsable | M3 – Carlos Olmedo                                                                                                     |
| Técnica              | BVA (capítulos 1 a 18 de Initial D) y EP (capítulo que no es un número)                                                |
| Nivel                | Unitaria, Integración, E2E                                                                                             |
| Prioridad            | Alta (LEC-01), Media (LEC-02, LEC-03)                                                                                  |
| Archivo de prueba    | `test/unitarias/lector/lector.test.ts`, `modelos.test.ts`, `test/integracion/lector/lector.test.ts`, `lectura.feature` |

**Precondiciones:** Initial D tiene los capítulos 1 a 18 en orden; sin sesión.

**Datos de prueba**

| Capítulo | Por qué (clase o límite) | Caso   | Esperado                                      |
| -------- | ------------------------ | ------ | --------------------------------------------- |
| 0        | Mínimo − 1               | LEC-03 | "Capítulo no encontrado." y "Volver al cómic" |
| 1        | Mínimo                   | LEC-02 | Sin "Anterior"; "Siguiente" → 2               |
| 2        | Mínimo + 1               | LEC-02 | "Anterior" → 1; "Siguiente" → 3               |
| 17       | Máximo − 1               | LEC-01 | "Anterior" → 16; "Siguiente" → 18             |
| 18       | Máximo                   | LEC-01 | "Anterior" → 17; sin "Siguiente"              |
| 19       | Máximo + 1               | LEC-03 | "Capítulo no encontrado."                     |
| `abc`    | No es un número          | LEC-03 | "Capítulo no encontrado."                     |

Archivos de datos: `test/unitarias/lector/datos/navegacion.csv`, `test/integracion/lector/datos/capitulos-limite.csv`

**Pasos**

| #   | Acción                                       | Resultado esperado del paso                                 |
| --- | -------------------------------------------- | ----------------------------------------------------------- |
| 1   | Abrir `/comics/initial-d/leer/<capítulo>`    | El lector muestra el capítulo o el mensaje de no encontrado |
| 2   | Revisar los enlaces "Anterior" y "Siguiente" | Los de la tabla                                             |
| 3   | (E2E) Desde el 17 pulsar "Siguiente"         | Se abre el 18 con su PDF y desaparece "Siguiente"           |
| 4   | (E2E) Desde el 19 pulsar "Volver al cómic"   | Se abre el detalle de Initial D                             |

**Resultado obtenido:** coincide en los tres niveles (con capítulos guardados en orden; en desorden ver DET-03).
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`; capturas de los escenarios LEC-06, LEC-01 y LEC-03
**Defecto:** —

### LEC-06: Abrir un capítulo en PDF

| Campo                | Valor                                                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Requerimiento        | RF-05 (desarrollo: KAN-11)                                                                                                          |
| Módulo / responsable | M3 – Carlos Olmedo                                                                                                                  |
| Técnica              | EP (tipo de capítulo: PDF o imágenes; esquema de la URL: permitido o no)                                                            |
| Nivel                | Unitaria, Integración, E2E                                                                                                          |
| Prioridad            | Alta                                                                                                                                |
| Archivo de prueba    | `test/unitarias/lector/componentes-capitulo.test.ts`, `lector.test.ts`, `test/integracion/lector/lector.test.ts`, `lectura.feature` |

**Datos de prueba**

| Entrada                                                 | Por qué (clase)                   | Esperado                                        |
| ------------------------------------------------------- | --------------------------------- | ----------------------------------------------- |
| `/comics/initial-d/chapters/Initial_D_1.pdf`            | PDF en `public/` (ruta relativa)  | El visor lo carga; el servidor responde un PDF  |
| URL `https://…s3…/capitulo.pdf`, `http://…`, `blob:…`   | Esquemas permitidos               | Se cargan tal cual                              |
| `javascript:…`, `data:…`, `file:…`, `ftp:…`, `http://[` | Esquemas no permitidos o URL rota | El visor carga `about:blank`                    |
| Capítulo de imágenes                                    | Otro tipo de capítulo             | Lista de `<img>` en el orden en que se subieron |

Archivo de datos: `test/unitarias/lector/datos/urls-visor.csv`

**Resultado obtenido:** coincide. En E2E el `src` del visor es la ruta del PDF y la petición a esa ruta responde 200 con `application/pdf`.
**Estado:** Pasa
**Ejecutado por / fecha / entorno:** Carlos Olmedo / 29 nov 2026 / Local
**Evidencia:** salida de `npm run test:jest`; capturas de los escenarios LEC-06 y LEC-01
**Defecto:** —

## Defectos y observaciones

| #   | Descripción                                                                                                                                                                                       | Caso           | Severidad sugerida | Jira          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------ | ------------- |
| 1   | Un cómic inexistente muestra "Cómic no encontrado." dentro del detalle y no la página 404: la ruta `**` está comentada en `app.routes.ts`.                                                        | DET-02         | Media              | KAN-27        |
| 2   | Los capítulos no se ordenan por número en el detalle ni en "Anterior"/"Siguiente" del lector. Además hay que decidir con Diseño si manda el orden por número (RN-07) o el orden manual del panel. | DET-03, LEC-02 | Alta               | KAN-93        |
| 3   | La portada del detalle no maneja el error de carga: queda la imagen rota y no se avisa (el catálogo sí avisa).                                                                                    | DET-07         | Baja               | Por registrar |
| 4   | La barra del lector muestra la etiqueta del capítulo dos veces (`reader.html` tiene dos `<span class="current">`).                                                                                | LEC-07         | Baja               | Por registrar |
| 5   | (Relacionado) `DEFAULT_COVER` apunta a `.jpg` y el archivo es `.png`; ya lo reportó M4 (defecto 1 de `m4-panel.md`).                                                                              | —              | Media              | M4            |
| 6   | (Observación) KAN-88 pedía Selenium; el equipo usa Playwright + playwright-bdd para todas las E2E (`test/README.md`), así que `lectura.feature` sigue esa decisión.                               | —              | —                  | —             |
