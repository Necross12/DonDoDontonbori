# Plantilla única de caso de prueba

Todos los módulos usan esta plantilla. Se basa en `team-project/templates/test-case-template.md` del curso y tiene los campos acordados en KAN-64: ID, técnica, precondiciones, pasos, datos, resultado esperado, resultado obtenido y estado.

## 1. Convenciones

**ID:** prefijo del área, un guion y dos dígitos (`AUTH-01`). Los IDs que ya aparecen en las tablas de los tickets de Jira (AUTH-01, CAT-01, UP-01…) se conservan con el mismo significado.

| Prefijo | Área                                      | Módulo        |
| ------- | ----------------------------------------- | ------------- |
| AUTH    | Registro, inicio y cierre de sesión       | M1            |
| USR     | Roles, estado de cuentas y nombre visible | M1            |
| CAT     | Catálogo y búsqueda                       | M2            |
| DET     | Detalle del cómic                         | M3            |
| LEC     | Lector                                    | M3            |
| PRG     | Progreso de lectura                       | M3            |
| PAN     | Formulario y lista de cómics del panel    | M4            |
| EST     | Estado de publicación                     | M4            |
| UP      | Subida de archivos                        | M4            |
| RET     | Retiro de contenido                       | M4            |
| TAG     | Tags                                      | M4            |
| FAV     | Favoritos                                 | M5            |
| NAV     | Rutas protegidas y 404                    | M5            |
| RT      | Tiempo real                               | M5            |
| RX      | Reacciones (TDD)                          | Gonzalo Celis |
| PERF    | Rendimiento                               | Rogelio Sosa  |
| DEP     | Despliegue                                | Diego Orozco  |

**Valores permitidos**

| Campo     | Valores                                                                                     |
| --------- | ------------------------------------------------------------------------------------------- |
| Técnica   | EP, BVA, DT (tabla de decisión), ST (transición de estados), Error (manejo de errores), TDD |
| Nivel     | Unitaria, Integración, E2E, Rendimiento, Manual                                             |
| Prioridad | Alta, Media, Baja                                                                           |
| Estado    | No ejecutado, Pasa, Falla, Bloqueado                                                        |
| Entorno   | Local, CI, Render                                                                           |

**Archivos de prueba:** `test/<nivel>/<elemento>/<archivo>.test.ts`, con `<nivel>` = `unitarias`, `integracion` o `aceptacion` (por ejemplo `test/integracion/autenticacion/auth.test.ts`). El nombre de cada `it()` empieza con el ID del caso: `it('AUTH-02 rechaza una contraseña de 7 caracteres', …)`. Así se puede buscar un caso en el código.

## 2. Plantilla

Copia este bloque para cada caso:

```markdown
### <ID>: <título en una línea>

| Campo                | Valor                                       |
| -------------------- | ------------------------------------------- |
| Requerimiento        | RF-xx (desarrollo: KAN-xx)                  |
| Módulo / responsable | Mx – Nombre                                 |
| Técnica              | EP / BVA / DT / ST / Error                  |
| Nivel                | Unitaria / Integración / E2E                |
| Prioridad            | Alta / Media / Baja                         |
| Archivo de prueba    | `test/<nivel>/<elemento>/<archivo>.test.ts` |

**Precondiciones**

- …

**Datos de prueba**

| Campo | Valor | Por qué (clase o límite) |
| ----- | ----- | ------------------------ |
| …     | …     | …                        |

Archivo de datos: `test/<nivel>/<elemento>/datos/<archivo>.csv`

**Pasos**

| #   | Acción | Resultado esperado del paso |
| --- | ------ | --------------------------- |
| 1   | …      | …                           |

**Resultado esperado**

- …

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/<ID>.png` (captura, log o respuesta HTTP)
**Defecto:** — (llave de Jira si falla)
```

## 3. Ejemplo

### AUTH-02: Registro con contraseña de 7 caracteres

| Campo                | Valor                                         |
| -------------------- | --------------------------------------------- |
| Requerimiento        | RF-01 (desarrollo: KAN-1)                     |
| Módulo / responsable | M1 – Diego Orozco                             |
| Técnica              | BVA                                           |
| Nivel                | Integración                                   |
| Prioridad            | Alta                                          |
| Archivo de prueba    | `test/integracion/autenticacion/auth.test.ts` |

**Precondiciones**

- La API corre con una base de datos de prueba vacía (mongodb-memory-server).
- El limitador de intentos se reinició antes de la prueba.

**Datos de prueba**

| Campo    | Valor                | Por qué (clase o límite)                 |
| -------- | -------------------- | ---------------------------------------- |
| name     | `Lector Siete`       | Nombre válido, para aislar la contraseña |
| email    | `limite7@dondo.test` | Correo válido que no existe              |
| password | `Abc1234`            | 7 caracteres: el mínimo (8) menos 1      |

Archivo de datos: `test/integracion/autenticacion/datos/registro-invalidos.csv`

**Pasos**

| #   | Acción                                                 | Resultado esperado del paso                                          |
| --- | ------------------------------------------------------ | -------------------------------------------------------------------- |
| 1   | Enviar `POST /auth/register` con los datos de la tabla | La API responde                                                      |
| 2   | Revisar el código y el cuerpo de la respuesta          | 400 con el mensaje "La contraseña debe tener al menos 8 caracteres." |
| 3   | Buscar el correo en la colección de usuarios           | No existe ningún usuario con `limite7@dondo.test`                    |

**Resultado esperado**

- 400 con el mensaje de longitud mínima y sin token.
- No se crea la cuenta.

**Resultado obtenido:** _(se llena al ejecutar)_
**Estado:** No ejecutado
**Ejecutado por / fecha / entorno:** — / — / —
**Evidencia:** `docs/evidencia/AUTH-02.txt` (respuesta HTTP)
**Defecto:** —

## 4. Forma corta para los tickets de Jira

Los tickets de módulo ya tienen esta tabla. Se sigue usando, con los mismos IDs del documento:

| ID      | Caso de prueba                   | Entrada   | Resultado esperado           | Resultado obtenido | Estado       |
| ------- | -------------------------------- | --------- | ---------------------------- | ------------------ | ------------ |
| AUTH-02 | Contraseña de 7 caracteres (BVA) | `Abc1234` | 400, "al menos 8 caracteres" |                    | No ejecutado |
