# Matriz de trazabilidad: requerimientos → casos de prueba

|            |                                                      |
| ---------- | ---------------------------------------------------- |
| Versión    | 1.0 (24 nov 2026)                                    |
| Ticket     | KAN-64; se comparte con Calidad para la RTM (KAN-54) |
| Referencia | `milestone-3-black-box.md` §4 (Traceability Matrix)  |

**Numeración:** la de la Entrega 1 de Diseño (RF-01 a RF-15 y RNF-01 a RNF-06). Es la misma de las etiquetas `rf-xx` y `rnf-xx` de Jira (KAN-24).

**Nombres y estado:** el nombre de cada RF se tomó de los tickets de desarrollo que lo citan, y el estado en el código es el de Jira al 24 nov. Cuando la sincronización de Diseño (KAN-36) esté lista, se reemplazan por los de esa tabla.

## 1. Resumen de cobertura

| Conjunto            | Total   | Con al menos un caso | Cobertura |
| ------------------- | ------- | -------------------- | --------- |
| RF de la Entrega 1  | 15      | 15                   | 100 %     |
| RF nuevo (KAN-25)   | 1       | 1                    | 100 %     |
| RNF                 | 6       | 6                    | 100 %     |
| **Casos planeados** | **100** |                      |           |

Los 15 RF tienen al menos un caso, así que **el 100 % de los RF _Must_ queda cubierto** sea cual sea su clasificación. En la revisión hay que copiar la prioridad MoSCoW de la Entrega 1 a la tabla 2.

**Casos por técnica:** EP 43, BVA 21, DT 10, ST 16, Error 3; de rendimiento y despliegue, 7. El hito pide como mínimo 5 EP, 5 BVA, 1 DT y 1 ST.

**Casos por módulo:** M1 19, M2 10, M3 17, M4 26, M5 17, TDD 4, Rendimiento 6, Despliegue 1.

**Resultado de la ejecución (2 dic):** Pasa 59, Falla 8, Bloqueado 14 y No ejecutado 19. De los 67 casos ejecutados pasa el 88 % (la meta de la estrategia es 90 %). Un caso cuenta como ejecutado si una prueba automatizada con su ID corre en `npm test` o si su resultado está documentado (rendimiento, en `test/milestones/M7/performance-results.md`).

## 2. Requerimientos funcionales → casos

| RF    | Requerimiento                                                                                 | Desarrollo (Jira)              | Estado en el código (24 nov)                                            | Casos de prueba                                                                                                    | Responsable                          | Ticket de pruebas  | N.º de casos |
| ----- | --------------------------------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------ | ------------------ | ------------ |
| RF-01 | Iniciar sesión con Google o con correo y contraseña (incluye el registro, alcance del 18 nov) | KAN-1, KAN-94                  | Hecho (KAN-94 en revisión)                                              | AUTH-01, AUTH-02, AUTH-04, AUTH-05, AUTH-06, AUTH-07, AUTH-08, AUTH-09, AUTH-10, AUTH-12, AUTH-13, AUTH-14, NAV-04 | M1 – Diego Orozco; M5 – Rogelio Sosa | KAN-65             | 13           |
| RF-02 | Cerrar sesión                                                                                 | KAN-1                          | Hecho                                                                   | AUTH-11, RT-03                                                                                                     | M1 – Diego Orozco; M5 – Rogelio Sosa | KAN-65             | 2            |
| RF-03 | Buscar y filtrar el catálogo por título, persona, editorial y género, con paginación          | KAN-7                          | Hecho                                                                   | CAT-01, CAT-02, CAT-03, CAT-04, CAT-05, CAT-06, CAT-07, CAT-08, CAT-09, CAT-10                                     | M2 – Gonzalo Celis                   | KAN-66             | 10           |
| RF-04 | Ver el detalle del cómic con sus capítulos ordenados                                          | KAN-10, KAN-93                 | Parcial: orden de capítulos en revisión (KAN-93); 404 en curso (KAN-27) | DET-01, DET-02, DET-03, DET-04, DET-05, DET-06, DET-07                                                             | M3 – Carlos Olmedo                   | KAN-67             | 7            |
| RF-05 | Leer los capítulos con carga diferida de páginas                                              | KAN-11                         | Parcial: abre el PDF; falta la carga diferida                           | LEC-01, LEC-02, LEC-03, LEC-04, LEC-05, LEC-06, LEC-07                                                             | M3 – Carlos Olmedo                   | KAN-67             | 7            |
| RF-06 | Registrar automáticamente el progreso de lectura                                              | KAN-12                         | Pendiente (sprint 3)                                                    | PRG-01, PRG-02, PRG-03                                                                                             | M3 – Carlos Olmedo                   | KAN-67             | 3            |
| RF-07 | Guardar cómics en favoritos y conservarlos en la cuenta                                       | KAN-13                         | Parcial: interfaz en memoria; falta la API                              | FAV-01, FAV-02, FAV-03, FAV-04, FAV-05, FAV-06, NAV-03                                                             | M5 – Rogelio Sosa                    | KAN-69             | 7            |
| RF-08 | Reaccionar a un capítulo con reacciones predefinidas                                          | KAN-14                         | Pendiente (se hará con TDD)                                             | RX-01, RX-02, RX-03, RX-04                                                                                         | TDD – Gonzalo Celis                  | KAN-70             | 4            |
| RF-09 | Recibir notificaciones en tiempo real                                                         | KAN-15                         | En revisión (Entrega 4)                                                 | RT-01, RT-02, RT-03, RT-04, RT-05, RT-06                                                                           | M5 – Rogelio Sosa                    | KAN-69 (propuesto) | 6            |
| RF-10 | Crear y editar cómics (publicador)                                                            | KAN-17                         | Hecho                                                                   | PAN-01, PAN-02, PAN-04, PAN-05, PAN-06, PAN-07, PAN-08, PAN-09                                                     | M4 – Diego Gómez                     | KAN-68             | 8            |
| RF-11 | Subir portadas y capítulos a S3 con progreso                                                  | KAN-26, KAN-33, KAN-34, KAN-35 | En curso; la subida de capítulos está en main desde la Entrega 4        | PAN-09, UP-01, UP-02, UP-03, UP-04, UP-05, UP-06, UP-07, UP-08                                                     | M4 – Diego Gómez                     | KAN-68             | 9            |
| RF-12 | Cambiar el estado de publicación del cómic                                                    | KAN-17                         | Hecho                                                                   | EST-01, EST-02, EST-03                                                                                             | M4 – Diego Gómez                     | KAN-68             | 3            |
| RF-13 | Retirar cómics, capítulos y reacciones (administrador)                                        | KAN-18                         | Parcial: solo borrado físico de cómics por admin                        | RET-01, RET-02, RET-03                                                                                             | M4 – Diego Gómez                     | KAN-68 (propuesto) | 3            |
| RF-14 | Gestionar tags (administrador)                                                                | KAN-16                         | Parcial: API hecha; pantalla en revisión                                | PAN-03, TAG-01, TAG-02, TAG-03                                                                                     | M4 – Diego Gómez                     | KAN-68             | 4            |
| RF-15 | Administrar roles y estado de las cuentas                                                     | KAN-2                          | Hecho                                                                   | AUTH-03, USR-01, USR-02, USR-03, USR-04                                                                            | M1 – Diego Orozco                    | KAN-65             | 5            |
| Nuevo | Mostrar el nombre del usuario con sesión (sin número; se numera en KAN-36)                    | KAN-25                         | En curso                                                                | USR-05                                                                                                             | M1 – Diego Orozco                    | KAN-65             | 1            |

## 3. Requerimientos no funcionales → casos

| RNF    | Requerimiento                                         | Tickets                | Casos de prueba                                                                                                                 | Responsable                                                                 | N.º de casos |
| ------ | ----------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------ |
| RNF-01 | Primera página del capítulo en 1.5 s o menos          | KAN-11, KAN-71         | LEC-05, PERF-01                                                                                                                 | M3 – Carlos Olmedo; Rendimiento – Rogelio Sosa                              | 2            |
| RNF-02 | Notificaciones en menos de 500 ms                     | KAN-15, KAN-71         | PERF-02                                                                                                                         | Rendimiento – Rogelio Sosa                                                  | 1            |
| RNF-03 | Todo el tráfico por HTTPS                             | KAN-29                 | DEP-01                                                                                                                          | Despliegue – Diego Orozco                                                   | 1            |
| RNF-04 | Disponibilidad (meta de la Entrega 1)                 | KAN-29, KAN-71         | PERF-05, DEP-02                                                                                                                 | Rendimiento – Rogelio Sosa                                                  | 2            |
| RNF-05 | 500 usuarios con la API en 2 s o menos en el P95      | KAN-71                 | PERF-03, PERF-04, PERF-05                                                                                                       | Rendimiento – Rogelio Sosa                                                  | 3            |
| RNF-06 | Seguridad de acceso: 401 sin sesión y 403 sin permiso | KAN-65, KAN-83, KAN-91 | AUTH-03, AUTH-09, AUTH-12, AUTH-13, USR-01, USR-03, PAN-02, UP-05, RET-02, TAG-03, FAV-06, NAV-02, NAV-03, NAV-05, RT-04, RX-04 | M1 – Diego Orozco; M4 – Diego Gómez; M5 – Rogelio Sosa; TDD – Gonzalo Celis | 16           |

NAV-01 (ruta inexistente → 404) no tiene RF propio: viene de las instrucciones de Cliente (KAN-27).

## 4. Catálogo de casos

**Estado:** todos empiezan en _No ejecutado_. Cada responsable lo cambia a _Pasa_, _Falla_ (con la llave del defecto) o _Bloqueado_ al ejecutar.
**Depende de:** ticket de desarrollo que tiene que cerrarse antes de poder ejecutar el caso.

### M1 · Autenticación y usuarios (Diego Orozco, KAN-65)

| ID      | Caso (entrada → resultado esperado)                                                                                                          | RF / RNF      | Técnica | Nivel                 | Prioridad | Depende de | Estado             |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------- | --------------------- | --------- | ---------- | ------------------ |
| AUTH-01 | Login con `lector@dondo.test` / `Reader12345` → 200 con token y usuario; el header muestra el nombre                                         | RF-01         | EP      | Integración, E2E      | Alta      | —          | Pasa               |
| AUTH-02 | Registro con contraseña de 7 caracteres → 400 "La contraseña debe tener al menos 8 caracteres."                                              | RF-01         | BVA     | Integración           | Alta      | —          | Pasa               |
| AUTH-03 | Lector pide `GET /users` → 403 "No tienes permiso para realizar esta acción."                                                                | RF-15, RNF-06 | DT      | Integración           | Alta      | —          | Pasa               |
| AUTH-04 | Registro con contraseña de 8 y de 72 caracteres → 201                                                                                        | RF-01         | BVA     | Integración           | Media     | —          | Pasa               |
| AUTH-05 | Registro con contraseña de 73 caracteres → 400 "no puede pasar de 72 caracteres"                                                             | RF-01         | BVA     | Integración           | Media     | —          | Pasa               |
| AUTH-06 | Registro con correo sin @ o vacío → 400 "Escribe un correo válido."; en mayúsculas → 201 y se guarda en minúsculas                           | RF-01         | EP      | Unitaria, Integración | Alta      | —          | Pasa               |
| AUTH-07 | Registro con un correo que ya existe → 409 "Ya existe una cuenta con ese correo."                                                            | RF-01         | EP      | Integración           | Alta      | —          | Pasa               |
| AUTH-08 | Login con contraseña incorrecta o correo inexistente → 401 con el mismo mensaje en ambos casos                                               | RF-01         | EP      | Integración, E2E      | Alta      | —          | Pasa               |
| AUTH-09 | Registro con un campo extra `"role": "admin"` → 400 (esquema estricto); la cuenta no nace como admin                                         | RF-01, RNF-06 | EP      | Integración           | Alta      | —          | Pasa               |
| AUTH-10 | Login con Google con un idToken que no se puede verificar (simulado) → 401 "No se pudo autenticar la cuenta."                                | RF-01         | EP      | Unitaria, Integración | Alta      | —          | Pasa               |
| AUTH-11 | Cerrar sesión → 200; el token anterior en `GET /auth/me` → 401; la app vuelve a una vista pública                                            | RF-02         | ST      | Integración, E2E      | Alta      | —          | Pasa               |
| AUTH-12 | Token vencido o alterado → la app limpia la sesión y manda a `/login?returnUrl=…` con aviso                                                  | RF-01, RNF-06 | ST      | Unitaria, E2E         | Alta      | —          | Pasa               |
| AUTH-13 | 20 intentos de login en 15 min → el 20.º responde normal; el 21.º → 429 "Demasiados intentos."                                               | RF-01, RNF-06 | BVA     | Integración           | Media     | —          | No ejecutado       |
| AUTH-14 | Registro con nombre de 0, 1, 60 y 61 caracteres → 400, 201, 201, 400                                                                         | RF-01         | BVA     | Integración           | Baja      | —          | Pasa               |
| USR-01  | Tabla de decisión de permisos: 4 roles × las acciones de la tabla de roles del README → 200/201, 401 o 403 según la tabla                    | RF-15, RNF-06 | DT      | Integración           | Alta      | —          | Pasa               |
| USR-02  | Admin cambia a un lector a publicador → la siguiente petición de ese usuario ya puede crear cómics sin volver a iniciar sesión               | RF-15         | ST      | Integración           | Media     | —          | Pasa               |
| USR-03  | Admin suspende una cuenta (active → banned) → login 403 "Tu cuenta está suspendida."; su token vigente → 401; al reactivarla vuelve a entrar | RF-15, RNF-06 | ST      | Integración           | Alta      | —          | Pasa               |
| USR-04  | Admin asigna el rol `superadmin` → 400 "Rol inválido."                                                                                       | RF-15         | EP      | Integración           | Media     | —          | Pasa               |
| USR-05  | Con sesión, el header muestra el nombre del usuario; sin sesión no aparece                                                                   | RF nuevo      | EP      | Unitaria, E2E         | Baja      | KAN-25     | Bloqueado (KAN-25) |

### M2 · Catálogo y búsqueda (Gonzalo Celis, KAN-66)

| ID     | Caso (entrada → resultado esperado)                                                                                | RF / RNF | Técnica | Nivel         | Prioridad | Depende de | Estado       |
| ------ | ------------------------------------------------------------------------------------------------------------------ | -------- | ------- | ------------- | --------- | ---------- | ------------ |
| CAT-01 | Búsqueda por título "Initial" → la lista muestra Initial D                                                         | RF-03    | EP      | Unitaria, E2E | Alta      | —          | Pasa         |
| CAT-02 | Búsqueda "zzzz" → "No se encontraron cómics"                                                                       | RF-03    | EP      | Unitaria, E2E | Alta      | —          | Pasa         |
| CAT-03 | Ir a la última página → muestra los cómics restantes y no hay botón "siguiente"                                    | RF-03    | BVA     | Unitaria, E2E | Media     | —          | Pasa         |
| CAT-04 | Búsqueda por persona (escritor o dibujante), por editorial y por género → solo los cómics que cumplen ese criterio | RF-03    | EP      | Unitaria      | Alta      | —          | Pasa         |
| CAT-05 | Texto vacío o solo espacios → se muestra el catálogo completo                                                      | RF-03    | EP      | Unitaria      | Media     | —          | No ejecutado |
| CAT-06 | Texto de 1 carácter → filtra sin error                                                                             | RF-03    | BVA     | Unitaria      | Baja      | —          | No ejecutado |
| CAT-07 | `paginate` con página 0 y con total + 1 → se ajusta a la 1 y a la última                                           | RF-03    | BVA     | Unitaria      | Media     | —          | No ejecutado |
| CAT-08 | 0, 4 y 5 cómics con `PAGE_SIZE = 4` → 1, 1 y 2 páginas                                                             | RF-03    | BVA     | Unitaria      | Media     | —          | No ejecutado |
| CAT-09 | API apagada → "No se pudo conectar con el servidor. Revisa que la API esté encendida."                             | RF-03    | Error   | Unitaria, E2E | Media     | —          | No ejecutado |
| CAT-10 | `GET /comics` → 200 con la lista de cómics                                                                         | RF-03    | EP      | Integración   | Alta      | —          | No ejecutado |

### M3 · Detalle y lector (Carlos Olmedo, KAN-67)

| ID     | Caso (entrada → resultado esperado)                                                                                      | RF / RNF      | Técnica | Nivel                      | Prioridad | Depende de | Estado             |
| ------ | ------------------------------------------------------------------------------------------------------------------------ | ------------- | ------- | -------------------------- | --------- | ---------- | ------------------ |
| DET-01 | Detalle de un cómic existente → portada, nombre, sinopsis, editorial, escritor, dibujante, géneros, estado y capítulos   | RF-04         | EP      | Unitaria, Integración, E2E | Alta      | —          | Pasa               |
| DET-02 | Cómic inexistente (`/comics/no-existe`) → página 404                                                                     | RF-04         | EP      | E2E                        | Alta      | KAN-27     | Falla (KAN-27)     |
| DET-03 | Capítulos guardados como 3, 1, 2 → se muestran 1, 2, 3                                                                   | RF-04         | EP      | Unitaria, Integración      | Alta      | KAN-93     | Falla (KAN-93)     |
| DET-04 | Cómic con 0 capítulos → estado vacío, sin error                                                                          | RF-04         | BVA     | Unitaria, Integración      | Media     | —          | Pasa               |
| DET-05 | `GET /comics/:id` con id inexistente o retirado → 404 "Cómic no encontrado."; la UI muestra ese mensaje sin "Reintentar" | RF-04         | EP      | Unitaria, Integración      | Alta      | —          | Pasa               |
| DET-06 | Mapper: DTO completo → modelo de dominio correcto; capítulo sin `fileName` ni `size` → se muestra "—"                    | RF-04         | EP      | Unitaria                   | Media     | —          | Pasa               |
| DET-07 | La portada del detalle no carga → aviso "No se pudo cargar la portada." y el resto del detalle se sigue viendo           | RF-04         | Error   | Unitaria                   | Baja      | —          | Falla (KAN-95)     |
| LEC-01 | Último capítulo (Initial D, cap. 18) → no hay botón "siguiente"                                                          | RF-05         | BVA     | Unitaria, Integración, E2E | Alta      | —          | Pasa               |
| LEC-02 | Primer capítulo → no hay botón "anterior"                                                                                | RF-05         | BVA     | Unitaria, Integración, E2E | Media     | —          | Pasa               |
| LEC-03 | Capítulo inexistente (Initial D, cap. 0, 19 o "abc") → mensaje de no encontrado                                          | RF-05         | EP      | Unitaria, Integración, E2E | Media     | —          | Pasa               |
| LEC-04 | Una página no carga → "Reintentar cargar imagen" en esa página y las demás se siguen viendo                              | RF-05         | Error   | Unitaria                   | Media     | KAN-11     | Bloqueado (KAN-11) |
| LEC-05 | Al abrir el capítulo solo se piden las primeras páginas; las demás se cargan al desplazarse                              | RF-05, RNF-01 | EP      | E2E                        | Media     | KAN-11     | Bloqueado (KAN-11) |
| LEC-06 | Abrir un capítulo en PDF → el visor muestra el documento (y no carga esquemas como `javascript:`)                        | RF-05         | EP      | Unitaria, Integración, E2E | Alta      | —          | Pasa               |
| LEC-07 | La barra del lector muestra la etiqueta del capítulo actual una sola vez                                                 | RF-05         | EP      | Unitaria                   | Baja      | —          | Falla (KAN-96)     |
| PRG-01 | Con sesión, abrir un capítulo → queda leído una sola vez (abrirlo otra vez no duplica el registro)                       | RF-06         | ST      | Integración                | Media     | KAN-12     | Bloqueado (KAN-12) |
| PRG-02 | Sin sesión, abrir un capítulo → no se crea ningún registro                                                               | RF-06         | EP      | Integración                | Media     | KAN-12     | Bloqueado (KAN-12) |
| PRG-03 | Sin conexión al abrir un capítulo → el progreso queda pendiente y se envía al reconectar                                 | RF-06         | ST      | Unitaria                   | Baja      | KAN-12     | Bloqueado (KAN-12) |

### M4 · Panel de cómics y tags (Diego Gómez, KAN-68)

| ID     | Caso (entrada → resultado esperado)                                                                                                                           | RF / RNF      | Técnica | Nivel                 | Prioridad | Depende de | Estado             |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------- | --------------------- | --------- | ---------- | ------------------ |
| PAN-01 | Publicador crea un cómic válido → 201, estado "ongoing" y él como dueño                                                                                       | RF-10         | EP      | Integración, E2E      | Alta      | —          | Pasa               |
| PAN-02 | Publicador edita el cómic de otro publicador → 403                                                                                                            | RF-10, RNF-06 | DT      | Integración           | Alta      | —          | Pasa               |
| PAN-03 | Admin crea un tag con un nombre que ya existe → rechazo con mensaje claro                                                                                     | RF-14         | EP      | Integración           | Media     | —          | Pasa               |
| PAN-04 | Título de 2, 3, 80 y 81 caracteres → 400, 201, 201, 400                                                                                                       | RF-10         | BVA     | Unitaria, Integración | Alta      | —          | Pasa               |
| PAN-05 | Descripción de 19, 20, 500 y 501 caracteres → 400, 201, 201, 400                                                                                              | RF-10         | BVA     | Unitaria, Integración | Media     | —          | Pasa               |
| PAN-06 | 0, 1, 10 y 11 géneros → 400, 201, 201, 400                                                                                                                    | RF-10         | BVA     | Integración           | Media     | —          | Pasa               |
| PAN-07 | Título con solo espacios → el formulario marca el error `blank` y no envía                                                                                    | RF-10         | EP      | Unitaria              | Media     | —          | Pasa               |
| PAN-08 | Salir del formulario con cambios sin guardar → pide confirmación; sin cambios no pregunta                                                                     | RF-10         | ST      | Unitaria              | Baja      | —          | Pasa               |
| PAN-09 | Portada de 0.7 MB, 1 MB y 5 MB → el límite debe ser el mismo en el formulario y en la API, con mensaje claro (hoy: formulario 5 MB, API 1 MB por cuerpo JSON) | RF-10, RF-11  | BVA     | Integración, E2E      | Media     | —          | Falla              |
| EST-01 | Transiciones válidas del estado según RN-06 (ongoing → paused → ongoing → completed) → 200 y el catálogo muestra el estado nuevo                              | RF-12         | ST      | Integración           | Media     | —          | Pasa               |
| EST-02 | Transición no permitida por RN-06 o estado fuera del catálogo (`deleted`) → 400 y el estado no cambia                                                         | RF-12         | ST      | Integración           | Media     | —          | Bloqueado          |
| EST-03 | El estado se mantiene al recargar la página y al reiniciar la API                                                                                             | RF-12         | ST      | E2E                   | Baja      | —          | No ejecutado       |
| UP-01  | Imagen PNG de 1 MB → vista previa, progreso hasta 100 % y mensaje de éxito                                                                                    | RF-11         | EP      | E2E                   | Alta      | —          | Pasa               |
| UP-02  | Archivo `.txt` o `.exe` en modo imágenes → mensaje de tipo no permitido y no se envía                                                                         | RF-11         | EP      | Unitaria, E2E         | Alta      | —          | No ejecutado       |
| UP-03  | Imagen de 8 MiB → se acepta; de 8 MiB + 1 byte → 413 "Cada imagen debe pesar máximo 8 MB."                                                                    | RF-11         | BVA     | Integración           | Alta      | —          | No ejecutado       |
| UP-04  | Cancelar la subida al 40 % → se detiene y se informa                                                                                                          | RF-11         | ST      | E2E                   | Media     | —          | No ejecutado       |
| UP-05  | Lector o publicador no dueño intenta eliminar un capítulo → 403 y mensaje claro                                                                               | RF-11, RNF-06 | DT      | Integración           | Alta      | —          | No ejecutado       |
| UP-06  | 80 imágenes en un capítulo → se acepta; 81 → rechazo                                                                                                          | RF-11         | BVA     | Integración           | Media     | —          | No ejecutado       |
| UP-07  | PDF de 50 MiB → se acepta; de 50 MiB + 1 byte → 413 "El PDF debe pesar máximo 50 MB."                                                                         | RF-11         | BVA     | Integración           | Media     | —          | No ejecutado       |
| UP-08  | PDF enviado al endpoint de imágenes → 400 "Solo se permiten imágenes JPEG, JPG o PNG."                                                                        | RF-11         | EP      | Integración           | Baja      | —          | Pasa               |
| RET-01 | Admin elimina un cómic con confirmación → desaparece del catálogo, también en otra ventana abierta                                                            | RF-13         | DT      | E2E                   | Alta      | —          | Pasa               |
| RET-02 | Publicador, aunque sea el dueño, intenta eliminar un cómic → 403                                                                                              | RF-13, RNF-06 | DT      | Integración           | Alta      | —          | Pasa               |
| RET-03 | Retiro lógico: el contenido retirado ya no se muestra, pero se guardan la fecha y el admin que lo retiró                                                      | RF-13         | EP      | Integración           | Media     | KAN-18     | Bloqueado (KAN-18) |
| TAG-01 | Admin crea, renombra y elimina (con confirmación) un tag → 201, 200, 200                                                                                      | RF-14         | EP      | Integración, E2E      | Media     | KAN-16     | Pasa               |
| TAG-02 | Nombre de tag de 0, 1, 40 y 41 caracteres → 400, 201, 201, 400                                                                                                | RF-14         | BVA     | Integración           | Media     | —          | Pasa               |
| TAG-03 | Publicador o lector intenta crear un tag → 403                                                                                                                | RF-14, RNF-06 | DT      | Integración           | Media     | —          | Pasa               |

### M5 · Favoritos, rutas protegidas, 404 y tiempo real (Rogelio Sosa, KAN-69)

| ID     | Caso (entrada → resultado esperado)                                                                        | RF / RNF      | Técnica | Nivel                 | Prioridad | Depende de | Estado         |
| ------ | ---------------------------------------------------------------------------------------------------------- | ------------- | ------- | --------------------- | --------- | ---------- | -------------- |
| FAV-01 | Con sesión, agregar un cómic a favoritos → aparece en la lista en 1 s o menos                              | RF-07         | EP      | Unitaria, E2E         | Alta      | —          | Pasa           |
| FAV-02 | Sin sesión, agregar a favoritos → invita a iniciar sesión y no cambia nada                                 | RF-07         | EP      | E2E                   | Alta      | —          | No ejecutado   |
| FAV-03 | Agregar el mismo cómic dos veces → una sola entrada                                                        | RF-07         | EP      | Unitaria, Integración | Media     | —          | Pasa           |
| FAV-04 | Los favoritos se mantienen al recargar y al cerrar y abrir sesión                                          | RF-07         | ST      | E2E                   | Alta      | KAN-13     | Pasa           |
| FAV-05 | Lista con 0 favoritos → estado vacío; quitar el único favorito → vuelve al estado vacío                    | RF-07         | BVA     | Unitaria              | Media     | —          | Pasa           |
| FAV-06 | `GET /favorites` sin token → 401                                                                           | RF-07, RNF-06 | EP      | Integración           | Alta      | KAN-13     | Pasa           |
| NAV-01 | Ruta inexistente `/xyz` → página 404                                                                       | — (KAN-27)    | EP      | E2E                   | Media     | KAN-27     | Falla (KAN-27) |
| NAV-02 | Lector entra a `/panel` → se redirige a `/acceso-denegado`                                                 | RNF-06        | DT      | Unitaria, E2E         | Alta      | —          | Pasa           |
| NAV-03 | Sin sesión entra a `/favoritos` → `/login?returnUrl=/favoritos`; al iniciar sesión vuelve a `/favoritos`   | RF-07, RNF-06 | EP      | E2E                   | Alta      | —          | Pasa           |
| NAV-04 | Con sesión entra a `/login` o `/registro` → se redirige (guestGuard)                                       | RF-01         | EP      | Unitaria              | Baja      | —          | Pasa           |
| NAV-05 | Directiva `hasRole`: muestra u oculta cada acción según el rol                                             | RNF-06        | DT      | Unitaria              | Media     | —          | Pasa           |
| RT-01  | Publicador sube un capítulo en la ventana A → la ventana B, de otro usuario, muestra el aviso sin recargar | RF-09         | ST      | E2E                   | Alta      | —          | No ejecutado   |
| RT-02  | Se detiene la API → indicador "Reconectando"; al volver → "Conectado" y la lista se resincroniza           | RF-09         | ST      | E2E                   | Media     | —          | No ejecutado   |
| RT-03  | Cerrar sesión → la conexión de Socket.IO se cierra                                                         | RF-09, RF-02  | ST      | Unitaria              | Media     | —          | No ejecutado   |
| RT-04  | Conexión al socket sin token o con token inválido → se rechaza con "Necesitas iniciar sesión."             | RF-09, RNF-06 | EP      | Integración           | Alta      | —          | Pasa           |
| RT-05  | El aviso de nuevo capítulo solo llega a quien tiene el cómic en favoritos (RN-08)                          | RF-09         | DT      | Integración           | Media     | KAN-13     | Pasa           |
| RT-06  | Navegar varias veces entre vistas → cada evento llega una sola vez (sin listeners duplicados)              | RF-09         | EP      | Unitaria              | Media     | —          | No ejecutado   |

### Reacciones con TDD (Gonzalo Celis, KAN-14 y KAN-70)

| ID    | Caso (entrada → resultado esperado)                           | RF / RNF      | Técnica | Nivel                       | Prioridad | Depende de | Estado             |
| ----- | ------------------------------------------------------------- | ------------- | ------- | --------------------------- | --------- | ---------- | ------------------ |
| RX-01 | Usuario sin reacción elige "fire" → se guarda "fire"          | RF-08         | EP      | Unitaria (TDD), Integración | Media     | KAN-14     | Bloqueado (KAN-14) |
| RX-02 | Usuario con "like" elige "love" → queda solo "love"           | RF-08         | ST      | Unitaria (TDD)              | Media     | KAN-14     | Bloqueado (KAN-14) |
| RX-03 | Reacción fuera del catálogo o texto libre → 400 y sin cambios | RF-08         | EP      | Unitaria (TDD), Integración | Media     | KAN-14     | Bloqueado (KAN-14) |
| RX-04 | Sin sesión intenta reaccionar → 401                           | RF-08, RNF-06 | EP      | Integración                 | Media     | KAN-14     | Bloqueado (KAN-14) |

### Rendimiento y despliegue (Rogelio Sosa, KAN-71; Diego Orozco, KAN-29)

| ID      | Caso (entrada → resultado esperado)                                                                     | RF / RNF       | Técnica | Nivel       | Prioridad | Depende de | Estado             |
| ------- | ------------------------------------------------------------------------------------------------------- | -------------- | ------- | ----------- | --------- | ---------- | ------------------ |
| PERF-01 | Tiempo hasta la primera página del capítulo → 1.5 s o menos                                             | RNF-01         | —       | Rendimiento | Media     | KAN-11     | Falla              |
| PERF-02 | Tiempo desde que se publica un capítulo hasta que llega el aviso → menos de 500 ms                      | RNF-02         | —       | Rendimiento | Media     | —          | Pasa               |
| PERF-03 | Carga con 500 usuarios sobre `GET /comics`, `GET /comics/:id` y `POST /auth/login` → P95 de 2 s o menos | RNF-05         | —       | Rendimiento | Alta      | KAN-29     | Falla              |
| PERF-04 | Estrés: subir usuarios hasta que el error pase del 5 % → se documenta el punto de quiebre               | RNF-05         | —       | Rendimiento | Media     | KAN-29     | Pasa               |
| PERF-05 | Pico: salto brusco de usuarios → la API responde y se recupera sin caerse                               | RNF-05, RNF-04 | —       | Rendimiento | Media     | KAN-29     | Pasa               |
| DEP-01  | Abrir el front y la API con `http://` en Render → redirige a `https://` y no hay contenido mixto        | RNF-03         | —       | Manual      | Media     | KAN-29     | Bloqueado (KAN-29) |
| DEP-02  | Health check cada minuto durante las pruebas de carga → sin caídas, según la meta de la Entrega 1       | RNF-04         | —       | Rendimiento | Media     | KAN-29     | Bloqueado (KAN-29) |
