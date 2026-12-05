# Gestión de datos de prueba

|            |                                                      |
| ---------- | ---------------------------------------------------- |
| Versión    | 1.0 (24 nov 2026)                                    |
| Ticket     | KAN-64                                               |
| Referencia | `milestone-3-black-box.md` §5 (Test Data Management) |

## 1. Dónde viven los datos

El hito 3 sugiere `tests/data/`, pero el equipo ya acordó en KAN-63 que todo lo de pruebas vive en **`test/`**. Los datos van en **CSV** (no JSON), en una carpeta `datos/` junto a la prueba que los usa; lo que comparten varios niveles va en `test/compartido/datos/`. La estructura completa está en [`test/README.md`](../../README.md).

```
test/
├── compartido/datos/
│   ├── usuarios.csv               # usuarios de prueba (todos los módulos)
│   ├── comics.csv                 # 3 cómics base, copiados de api/db.json
│   └── capitulos.csv              # capítulos de esos cómics (comic_id → number, title, pdfUrl)
├── unitarias/<elemento>/datos/     # p. ej. guards/datos/rutas-por-rol.csv (M5)
├── integracion/<elemento>/datos/   # p. ej. autenticacion/datos/registro-*.csv (M1)
├── aceptacion/<elemento>/
└── rendimiento/datos/              # usuarios y cómics de JMeter
```

Las listas dentro de una celda se separan con `|` (por ejemplo `genres`: `Acción|Drama`; `involved`: `nombre:rol|nombre:rol`).

## 2. Usuarios de prueba

Están en `test/compartido/datos/usuarios.csv` (columna `grupo`: `base` son las tres cuentas del README, `extra` los casos especiales). Las cuentas `base` las carga también `test/compartido/entorno-local.ts`, así que funcionan igual en integración, aceptación y rendimiento.

| Rol               | Correo                   | Contraseña       | Estado | Para qué                                           |
| ----------------- | ------------------------ | ---------------- | ------ | -------------------------------------------------- |
| Administrador     | ` .test`                 | `Admin12345`     | active | Permisos de admin: tags, usuarios, eliminar cómics |
| Publicador        | `publicador@dondo.test`  | `Publisher12345` | active | Dueño de los cómics que se crean en las pruebas    |
| Lector            | `lector@dondo.test`      | `Reader12345`    | active | Favoritos, lector, accesos denegados               |
| Publicador 2      | `publicador2@dondo.test` | `Publisher2345`  | active | No es dueño: PAN-02 y UP-05 (403)                  |
| Lector suspendido | `suspendido@dondo.test`  | `Banned12345`    | banned | USR-03: cuenta suspendida                          |

El archivo también trae `login_invalido`, con credenciales incorrectas y su código esperado (AUTH-08, USR-03).

**Inicio de sesión con Google:** en unitarias e integración se simula `google-auth-library` (`verifyIdToken` devuelve un payload fijo o lanza un error). No se guardan tokens ni cuentas de Google reales en el repositorio. El recorrido real con Google solo se prueba a mano en Render, con la cuenta de un integrante, y no se automatiza.

**Visitante:** no necesita datos; es la ausencia de token.

## 3. Conjuntos de datos

Cada archivo CSV sigue estas reglas:

- UTF-8, separado por comas, con encabezado.
- La primera columna es `caso`, con el ID del caso que lo usa (por ejemplo `AUTH-02`).
- Las columnas de resultado se llaman `expected_status` y `expected_message`. Si `expected_message` está vacío, solo se revisa el código HTTP (pasa con los mensajes por defecto de Zod).
- Una fila es un caso de entrada. En Jest se cargan con `test.each`.

| Archivo                                                  | Casos                                       | Qué contiene                                                                                                          |
| -------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `integracion/autenticacion/datos/registro-validos.csv`   | AUTH-04, AUTH-06, AUTH-14                   | Contraseña de 8 y de 72 caracteres, nombre de 1 y de 60, correo en mayúsculas (se guarda en minúsculas) → 201         |
| `integracion/autenticacion/datos/registro-invalidos.csv` | AUTH-02, AUTH-05, AUTH-06, AUTH-07, AUTH-14 | Contraseña de 7 y de 73, correo sin @ o vacío, correo duplicado, nombre vacío o de 61 → 400 o 409                     |
| `compartido/datos/comics.csv` y `capitulos.csv`          | CAT, DET, LEC, PAN                          | Absolute Batman (4 capítulos, ongoing), Initial D (18 capítulos, ongoing) y Ben 10: Dynamite (4 capítulos, completed) |

Archivos que cada módulo debe agregar (sugerencia):

| Módulo | Archivo                                    | Para                                                                                  |
| ------ | ------------------------------------------ | ------------------------------------------------------------------------------------- |
| M2     | `catalogo/busquedas.csv`                   | Texto, criterio y resultado esperado (CAT-01, CAT-02, CAT-04 a CAT-06)                |
| M2     | `catalogo/paginacion.csv`                  | Total de cómics, página pedida, página y elementos esperados (CAT-03, CAT-07, CAT-08) |
| M3     | `lector/capitulos-limite.csv`              | Cómic, capítulo y si hay anterior o siguiente (LEC-01 a LEC-03)                       |
| M4     | `panel/comic-limites.csv`                  | Campo, longitud o cantidad y código esperado (PAN-04 a PAN-06, TAG-02)                |
| M4     | `panel/archivos.csv`                       | Tipo, tamaño en bytes y código esperado (UP-02, UP-03, UP-06 a UP-08)                 |
| M5     | `unitarias/guards/datos/rutas-por-rol.csv` | Rol, ruta y destino esperado (NAV-02 a NAV-05)                                        |

**Archivos grandes:** no se suben imágenes de 8 MiB ni PDF de 50 MiB al repositorio. Se generan dentro de la prueba con `Buffer.alloc(8 * 1024 * 1024 + 1)` y el nombre y el tipo MIME correctos. En `archivos/` solo van archivos pequeños y reales (un PNG de unos KB, un PDF de una página, un `.txt` para el tipo inválido).

## 4. Base de datos y servicios en cada nivel

| Nivel       | Base de datos                                  | Cómo se cargan los datos                                                            | Limpieza                                                                |
| ----------- | ---------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Unitaria    | Ninguna (repositorios y modelos simulados)     | Filas de `comics.csv` y `usuarios.csv`                                              | No aplica                                                               |
| Integración | mongodb-memory-server, una instancia por suite | En `beforeEach`, crear los usuarios y cómics que use la prueba                      | `afterEach` borra las colecciones; `afterAll` detiene la instancia      |
| E2E         | BD local o `dondo_test`                        | `test/compartido/entorno-local.ts` (MongoDB en memoria; Playwright lo levanta solo) | Los cómics creados en la prueba usan id `e2e-*` y se borran al terminar |
| Rendimiento | BD de prueba en Render, acordada con el equipo | Seed antes de la corrida                                                            | Se vacía después                                                        |

**S3:** en unitarias e integración se simula el cliente de S3 (aws-sdk-client-mock o `jest.mock`). En E2E de subida se usa el bucket real solo con cómics `e2e-*`, y la prueba borra lo que sube.

## 5. Reglas

1. **Sin datos personales.** Nombres inventados y correos con el dominio reservado `.test`.
2. **Contraseñas solo de prueba.** Las de este archivo no se usan en ninguna cuenta real ni en la BD de producción (`seed.ts` ya se niega a correr con `NODE_ENV=production`).
3. **Sin secretos en el repositorio.** `MONGO_URI`, `JWT_SECRET` y las llaves de AWS van en `.env` (local) o en los secretos de GitHub Actions. En CI, `JWT_SECRET` puede ser cualquier cadena de 32 caracteres o más.
4. **Pruebas independientes.** Ninguna prueba depende de lo que dejó otra; cada una crea y limpia sus datos.
5. **Archivos compartidos.** En `usuarios.csv` y `comics.csv` solo se agregan registros; no se cambian los que otro módulo ya usa.
6. **Datos deterministas.** Nada de fechas o valores al azar sin semilla; si hace falta una fecha, se fija con `jest.useFakeTimers()`.
