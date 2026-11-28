# DonDoDontonbori

Dandadan, dandadan, dandadan, dandadan, dandadan Dandadan, dandadan, dandadan, dandadan, dandadan Dandadan, dandadan, dandadan, dandadan, dandadan Dandadan, dandadan, dandadan

DonDoDontonbori es una plataforma web para leer mangas, cómics y novelas gráficas: busca en el catálogo, guarda tus favoritos y lee los capítulos en PDF directamente desde el navegador.

Este proyecto fue generado con [Angular CLI](https://github.com/angular/angular-cli) versión 21.2.26.

## Servidor de desarrollo

Para iniciar el servidor de desarrollo local, ejecuta:

```bash
ng serve
```

Cuando el servidor esté corriendo, abre el navegador en `http://localhost:4200/`. La aplicación se recarga automáticamente al modificar los archivos fuente.

## Generación de código

Angular CLI incluye herramientas para generar código. Para crear un componente nuevo, ejecuta:

```bash
ng generate component nombre-del-componente
```

Para ver la lista completa de schematics disponibles (como `components`, `directives` o `pipes`), ejecuta:

```bash
ng generate --help
```

## Compilación

Para compilar el proyecto, ejecuta:

```bash
ng build
```

Los archivos resultantes se guardan en el directorio `dist/`. Por defecto, la compilación de producción optimiza la aplicación para mejorar su rendimiento y velocidad.

## Pruebas unitarias

Para ejecutar las pruebas unitarias con [Vitest](https://vitest.dev/), usa:

```bash
ng test
```

## Pruebas end-to-end

Para pruebas end-to-end (e2e), ejecuta:

```bash
ng e2e
```

Angular CLI no incluye un framework e2e por defecto; puedes elegir el que mejor se adapte a tu proyecto.

## Recursos adicionales

Para más información sobre Angular CLI y sus comandos, consulta la [referencia de Angular CLI](https://angular.dev/tools/cli).

---

### Reportes de pruebas (Jest y Playwright)

Primero genera ambos reportes (cobertura de Jest en `docs/jest/cobertura/` y reporte HTML de Playwright en `docs/playwright/`):

```bash
npm run test:docs
```

Después ábrelos en el navegador (funciona en Windows, macOS y Linux):

```bash
npm run test:docs:jest         # reporte de cobertura de Jest
npm run test:docs:playwright   # reporte de Playwright (Ctrl+C para cerrarlo)
npm run test:docs:abrir        # abre los dos
```

## Entrega 3: integración con API

### Fuente de datos: API simulada con json-server

**Por qué json-server:** permite tener un CRUD REST real (GET/POST/PATCH/DELETE) a partir de un solo archivo (`api/db.json`) sin escribir un backend. Así el equipo se concentró en la capa de datos, los formularios y los estados de la UI. No sirve para producción: no valida, no autentica y no maneja concurrencia.

**Cómo se reemplazará por una API real:**

1. La app solo depende de la clase abstracta `ComicRepository`. La implementación actual es `HttpComicRepository` (se registra en `app.config.ts`).
2. Para migrar: ajustar `environment.apiUrl`, adaptar rutas y formas de respuesta en `HttpComicRepository` / `comic.mapper.ts` y mantener el mismo contrato (ver abajo).
3. `ApiError` y el interceptor ya traducen los códigos HTTP estándar, así que la UI no cambia.
4. La búsqueda y la paginación hoy se hacen en el cliente sobre la lista cargada (catálogo pequeño). Con un catálogo grande se moverían al servidor (`?_page&_limit&q`), tocando solo `ComicStore`.

### Cómo correrlo

```bash
npm install
npm run dev       # Express en http://localhost:3000 + Angular en http://localhost:4200
# requiere las variables del backend en .env (raíz del proyecto)
# json-server opcional: npm run api (puerto 3001)
```

Las URLs base están en `src/environments/environment*.ts` (`apiUrl` y `authUrl` apuntan a Express).

### Contrato de API (recurso `comics`)

| Método | Endpoint         | Descripción                                    | Éxito         | Errores                 |
| ------ | ---------------- | ---------------------------------------------- | ------------- | ----------------------- |
| GET    | `/comics`        | Lista todos los cómics                         | 200 `Comic[]` | 0 (sin conexión), 5xx   |
| GET    | `/comics/:id`    | Detalle                                        | 200 `Comic`   | 404                     |
| GET    | `/comics?id=:id` | Verifica si un id existe (validador asíncrono) | 200 `Comic[]` | 5xx                     |
| POST   | `/comics`        | Crea un cómic                                  | 201 `Comic`   | 400, 500 (id duplicado) |
| PATCH  | `/comics/:id`    | Edita campos (no toca capítulos)               | 200 `Comic`   | 404, 400                |
| DELETE | `/comics/:id`    | Elimina                                        | 200 `{}`      | 404                     |

**Modelo `Comic`**

```json
{
  "id": "string (slug del título; coincide con la carpeta en public/comics)",
  "title": "string (3-80)",
  "description": "string (20-500)",
  "cover": "string (ruta en public, .jpg/.jpeg/.png/.webp)",
  "publisher": "string",
  "status": "ongoing | completed",
  "genres": ["string (mínimo 1)"],
  "involved": [{ "name": "string", "role": "writer | artist" }],
  "chapters": [{ "number": 1, "title": "string", "pdfUrl": "string (.pdf)" }]
}
```

**Errores y cómo los trata la app**

| Estado HTTP | Mensaje al usuario                                                     |
| ----------- | ---------------------------------------------------------------------- |
| 0           | No se pudo conectar con el servidor. Revisa que la API esté encendida. |
| 400 / 422   | Los datos enviados no son válidos.                                     |
| 404         | No encontramos el recurso solicitado.                                  |
| 409         | Ya existe un registro con esos datos.                                  |
| 5xx         | El servidor tuvo un problema. Intenta de nuevo en unos minutos.        |

json-server devuelve cuerpos de error vacíos o en texto plano, así que el mensaje se decide por código HTTP en un único lugar (`shared/api/error.interceptor.ts` → `ApiError`).

### Arquitectura de datos

- `shared/repositories/`: contrato (`ComicRepository`) e implementación HTTP. Es el único lugar con HTTP.
- `shared/api/`: DTOs, mapper a modelos de dominio, `ApiError` e interceptor global.
- `shared/services/comic-store.ts`: estado con signals (lista, estado de carga, error) y mutaciones.
- `shared/utils/load-resource.ts`: carga de un recurso por ruta con estados de carga, error y reintento.
- Estados de UI (cargando, error, vacío) con `app-data-state`; éxito o fallo de las operaciones con toasts.

### Formularios

Un solo componente reactivo (`ComicForm`) sirve para alta (`/panel/comics/nuevo`) y edición (`/panel/comics/:id/editar`, precargado desde la API). Validaciones: campos obligatorios, longitudes, `noBlank`, `publicAsset` (ruta y extensión válidas), `minSelected` (mínimo 1 género), `namesList` y un validador asíncrono `uniqueComicId`. El botón se deshabilita mientras se guarda, y el guard `pendingChangesGuard` pregunta antes de salir con cambios sin guardar.

### Fuera de alcance en esta entrega

- Autenticación real (Login y Registro siguen simulados).
- Usuarios del panel y favoritos (persisten solo en memoria).
- Subida de archivos (la portada se captura como ruta en `public`).
-

## Fuente de autenticación y justificación

API propia en Node/Express (`backend/`) con MongoDB (Mongoose) y JWT.
Se eligió porque el proyecto ya usa MongoDB y Google Identity Services, y porque permite
**validar el rol en el servidor**: ocultar un botón en Angular no basta, la API responde 401/403.

- Contraseñas con **bcrypt** (12 rondas). Nunca se guardan ni se devuelven en texto plano.
- Login con credenciales locales y con **Google** (el frontend manda el ID token y la API lo valida con `google-auth-library`).
- Entradas validadas con **Zod** (esquemas `strict`, solo strings) y `sanitizeFilter` de Mongoose contra inyección NoSQL.
- `helmet`, `cors` con lista de orígenes y `express-rate-limit` en login/registro/google.

## Token: manejo y almacenamiento

- JWT firmado (HS256) con duración de **72 horas**. Lleva solo el id del usuario (`sub`) y una versión (`tv`).
- El **rol no va en el token**: la API lo lee de MongoDB en cada petición. Si cambias un rol o suspendes una cuenta, el efecto es inmediato.
- **Cerrar sesión** sube `tokenVersion` en la BD, así el token deja de servir aunque no haya vencido.
- En el navegador se guarda en `localStorage` (`dondo.token`). Al recargar, la app llama a `GET /auth/me` para recuperar el usuario y el rol **antes** de la primera navegación.
- `authInterceptor` agrega `Authorization: Bearer …` solo a peticiones hacia nuestras APIs.
- `errorInterceptor` es el único lugar donde se maneja el 401 (limpia sesión y manda a `/login?returnUrl=…` con aviso) y donde se arma el mensaje del 403.

## Roles y permisos

El rol sale de la sesión (login o `/auth/me`). Los usuarios nuevos nacen como `reader`; `publisher` y `admin` se asignan desde MongoDB o por un admin en `/panel/usuarios`.

| Acción                                 | Visitante | Lector (`reader`) | Publicador (`publisher`) | Administrador (`admin`) |
| -------------------------------------- | :-------: | :---------------: | :----------------------: | :---------------------: |
| Ver catálogo, detalle y leer capítulos |     ✔     |         ✔         |            ✔             |            ✔            |
| Favoritos                              |     ✘     |         ✔         |            ✔             |            ✔            |
| Entrar al panel                        |     ✘     |         ✘         |            ✔             |            ✔            |
| Crear cómic                            |     ✘     |         ✘         |            ✔             |            ✔            |
| Editar cómic                           |     ✘     |         ✘         |    ✔ (solo los suyos)    |     ✔ (cualquiera)      |
| **Eliminar cómic**                     |     ✘     |         ✘         |            ✘             |            ✔            |
| Crear / renombrar / eliminar tags      |     ✘     |         ✘         |            ✘             |            ✔            |
| Ver usuarios, cambiar rol, suspender   |     ✘     |         ✘         |            ✘             |            ✔            |

Códigos: sin sesión → **401**; sesión sin permiso → **403** (la interfaz muestra el mensaje y no cambia el estado).

## Endpoints

| Método            | Ruta                     | Quién                     |
| ----------------- | ------------------------ | ------------------------- |
| POST              | `/auth/register`         | público                   |
| POST              | `/auth/login`            | público                   |
| POST              | `/auth/google`           | público                   |
| GET               | `/auth/me`               | sesión                    |
| POST              | `/auth/logout`           | sesión                    |
| PATCH             | `/users/me`              | sesión                    |
| GET               | `/users`, `/users/:id`   | admin                     |
| PATCH             | `/users/:id/role`        | admin                     |
| PATCH             | `/users/:id/status`      | admin                     |
| DELETE            | `/users/:id`             | admin                     |
| GET               | `/comics`, `/comics/:id` | público                   |
| POST              | `/comics`                | publisher, admin          |
| PATCH             | `/comics/:id`            | dueño (publisher) o admin |
| DELETE            | `/comics/:id`            | admin                     |
| GET               | `/tags`                  | público                   |
| POST/PATCH/DELETE | `/tags…`                 | admin                     |

## Variables de entorno

Copia `.env.example` a `.env` y llena los valores (el `.env` real **no** se sube al repositorio).
Además, `src/environments/environment*.ts` lleva `authUrl` y `googleClientId` (el ID de cliente de Google es público).

## Cómo correrlo

```bash
npm install
npm run seed      # crea usuarios de prueba y tags (solo desarrollo)
npm run dev       # json-server :3000 + API :3001 + Angular :4200
```

## Usuarios de prueba

| Rol           | Correo                  | Contraseña       |
| ------------- | ----------------------- | ---------------- |
| Administrador | `admin@dondo.test`      | `Admin12345`     |
| Publicador    | `publicador@dondo.test` | `Publisher12345` |
| Lector        | `lector@dondo.test`     | `Reader12345`    |

## Entrega 4 — Archivos y tiempo real

### Fuentes elegidas y justificación

| Parte       | Fuente                                                                     | Justificación                                                                                      |
| ----------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Archivos    | Nuestra API (Express + MongoDB) con almacenamiento en **Amazon S3**        | La API ya manejaba capítulos en imágenes y PDF; reutiliza el token y los permisos de la Entrega 3. |
| Tiempo real | **Socket.IO** en el mismo servidor de la API (`REALTIME_URL`, puerto 3000) | Ya existía el canal de presencia; compartir servidor evita una segunda autenticación.              |

No usamos BaaS ni servidor de prueba, porque el backend real ya expone ambas cosas.

**Dónde vive cada dato:** los datos del cómic (título, géneros, estado, dueño y la lista de capítulos con sus
URLs) están en **MongoDB**; la portada se guarda en MongoDB como imagen en base64; las páginas y los PDF de los
capítulos están en **S3**, y en MongoDB solo queda su URL pública.

### Cómo levantarlo

```bash
npm install
cp .env.example .env     # completar los valores
npm run dev              # backend (3000) + Angular (4200)
```

Por separado: `npm run api:auth` (backend) y `npm start` (Angular). `npm start` y `npm run build` generan
`src/environments/*.ts` a partir del `.env` con `scripts/set-env.mjs`. `npm run api` (json-server, puerto 3001)
ya no se necesita para esta entrega.

Scripts de verificación:

```bash
node scripts/check-s3.mjs                              # prueba escritura, lectura y borrado en S3
node scripts/check-realtime.mjs http://localhost:3000 <token>   # prueba el socket con un JWT
```

El token se copia de Local Storage tras iniciar sesión.

### Variables de entorno

Cliente (las convierte `scripts/set-env.mjs` en `src/environments/*.ts`):

| Variable           | Descripción                            |
| ------------------ | -------------------------------------- |
| `API_URL`          | API secundaria (json-server, heredada) |
| `AUTH_URL`         | API de autenticación y cómics          |
| `REALTIME_URL`     | Servidor Socket.IO                     |
| `GOOGLE_CLIENT_ID` | Inicio de sesión con Google            |

Backend (solo en `.env`, nunca en el repo): `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `AWS_REGION`,
`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_BUCKET_NAME`.

### Configuración de S3

- Bucket `dondodontonbori-bucket` en `us-east-1`, con ACLs deshabilitadas.
- **Lectura pública** solo de la carpeta `comics/` mediante política de bucket (`s3:GetObject`), para que las
  miniaturas y el lector carguen con la URL directa.
- **CORS** para el origen del front (`GET`, `HEAD`), necesario para el botón Descargar.
- El backend usa un usuario IAM con permisos mínimos (`s3:PutObject` y `s3:DeleteObject` sobre `comics/*`).
- Las llaves van solo en el `.env` local; `.env` está en `.gitignore`.

### Archivos (entidad: Cómic y sus Capítulos)

- **Subida** en `/panel/comics/:id/capitulos`: input `type="file"` y arrastrar y soltar. Imágenes PNG/JPG
  (máx. **8 MB** c/u, hasta **80** por capítulo) o un PDF (máx. **50 MB**). Estos límites coinciden con los del
  backend (`multer.ts`). Se valida tipo y tamaño antes de enviar y se muestra el motivo del rechazo.
- **Vista previa** de las imágenes, **barra y porcentaje de progreso** (`HttpClient` con `reportProgress`; se usa
  XHR porque `fetch` no reporta el progreso de subida), **cancelación** y mensaje de éxito o error.
- **Visualización**: miniatura (primera página) si es de imágenes; si es PDF, nombre, tipo y tamaño.
- **Abrir** (lector) y **Descargar** (el PDF, o todas las páginas del capítulo).
- **Eliminar** pide confirmación y borra también los objetos de S3. Solo el **dueño del cómic o un admin** pueden
  subir, reordenar o eliminar: el cliente lo oculta (`Permissions`) y el backend lo exige (responde 403).
- Todas las peticiones están en la capa de servicios (`HttpChapterRepository`, `FileService`) y llevan el token por
  `authInterceptor`.

### Tiempo real

Una **única conexión** para toda la app (`src/app/shared/services/realtime/realtime.ts`):

- Se abre al iniciar sesión enviando el JWT en `handshake.auth.token` y se cierra al cerrar sesión. El servidor
  valida el token (`backend/src/core/socketAuth.ts`) y rechaza las conexiones sin token válido.
- **Reconexión automática** (1 s a 5 s, sin límite de intentos). Al reconectar emite `reconnected$` y cada vista se
  resincroniza (lista de cómics, detalle, gestor de capítulos) y vuelve a unirse a la sala del cómic.
- **Indicador** en el header: Conectado, Reconectando o Desconectado (con botón Reintentar).
- Los componentes no usan `socket.io` directamente: usan `realtime.on(evento)` con `takeUntilDestroyed()`. Los
  listeners viven una sola vez en servicios raíz, así que no se duplican al navegar.
- Sin conexión, las acciones que la necesitan (subir, reordenar y eliminar capítulos) muestran un aviso.

Funcionalidades en vivo: el catálogo y "Mis cómics" se actualizan cuando otro usuario crea, edita o elimina un
cómic; aviso al agregarse un capítulo; contador de personas leyendo.

#### Contrato de eventos

| Evento                | Lo envía              | Payload                                    | Efecto en la interfaz                      |
| --------------------- | --------------------- | ------------------------------------------ | ------------------------------------------ |
| `comic:join`          | Cliente               | `string` (id del cómic)                    | Entra a la sala `comic:<id>`.              |
| `comic:leave`         | Cliente               | `string` (id del cómic)                    | Sale de la sala.                           |
| `comic:viewers`       | Servidor              | `{ count: number }`                        | Actualiza "N leyendo ahora".               |
| `comic:chapter-added` | Servidor (a la sala)  | `{ comicId, chapter }`                     | Toast y recarga del detalle.               |
| `notification:new`    | Servidor (al usuario) | `{ id, type, payload, readAt, createdAt }` | Toast, contador y lista de notificaciones. |
| `comic:created`       | Servidor (a todos)    | `{ comic }`                                | Agrega el cómic a las listas.              |
| `comic:updated`       | Servidor (a todos)    | `{ comic }`                                | Reemplaza el cómic en listas y gestor.     |
| `comic:deleted`       | Servidor (a todos)    | `{ id }`                                   | Quita el cómic de las listas.              |

`notification:new` llega solo a quien le corresponde, porque cada conexión entra a la sala `user:<id>`:

| `type`              | Quién la recibe                                                     | `payload`                                              |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| `new_chapter`       | Quien tiene el cómic en favoritos, menos quien publicó el capítulo. | `{ comicId, comicTitle, chapterNumber, chapterTitle }` |
| `role_changed`      | La persona a la que se le cambió el rol.                            | `{ role }`                                             |
| `account_suspended` | La persona suspendida; después se cierran sus conexiones.           | `{}`                                                   |

Todas se guardan en la colección `notifications`: quien no está conectado las ve al volver. Si se está en el detalle
del cómic, no se repite el toast de capítulo nuevo.

`comic` es el JSON del cómic (`id`, `title`, `chapters`, `ownerId`, ...). `comic:updated` también se emite al
subir, reordenar o eliminar capítulos.

### Notificaciones

La campanita del encabezado muestra las no leídas y abre un panel con las 6 más recientes; "Ver más" lleva a
`/notificaciones`.
Pasar el cursor (o enfocar, o hacer clic) marca como leída y el clic en un capítulo nuevo abre el cómic.

| Método y ruta                   | Respuesta                                             |
| ------------------------------- | ----------------------------------------------------- |
| `GET /notifications`            | Las 100 más recientes de la cuenta                    |
| `PATCH /notifications/:id/read` | La notificación leída (404 si no es de quien la pide) |
| `PATCH /notifications/read-all` | `{}`                                                  |

Todas requieren sesión (401). Se borran al eliminar el cómic o el usuario.

### Contrato REST de archivos

| Método y ruta                          | Cuerpo                                   | Respuesta |
| -------------------------------------- | ---------------------------------------- | --------- |
| `POST /comics/:id/capitulos/imagenes`  | multipart: `number`, `title`, `images[]` | cómic     |
| `POST /comics/:id/capitulos/pdf`       | multipart: `number`, `title`, `pdf`      | cómic     |
| `PATCH /comics/:id/capitulos/orden`    | `{ order: number[] }`                    | cómic     |
| `DELETE /comics/:id/capitulos/:number` | —                                        | cómic     |

Cada capítulo puede traer `fileName` y `size` (bytes). Los capítulos anteriores a esta entrega no los tienen y la
interfaz muestra "—".

### Limitaciones conocidas

- La conexión solo se abre con sesión: los visitantes no ven el contador de lectores ni las actualizaciones en vivo.
- Los cómics antiguos sin `owner` no traen `ownerId`: el cliente los deja pasar y el servidor decide.
- La descarga de capítulos en imágenes baja una página a la vez.
- El CORS del bucket solo incluye el origen de desarrollo; al desplegar hay que agregar el dominio del front.

### Usuarios de prueba

[COMPLETAR: tabla de la entrega anterior con rol, correo y contraseña]

### Flujo de trabajo

La rama `feat/socket` se integró a `main` por Pull Request revisado por otro integrante. El commit evaluado está
etiquetado como `entrega-4`.
