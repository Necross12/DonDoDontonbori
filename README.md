# DonDoDontonbori

Dandadan, dandadan, dandadan, dandadan, dandadan
Dandadan, dandadan, dandadan, dandadan, dandadan
Dandadan, dandadan, dandadan, dandadan, dandadan
Dandadan, dandadan, dandadan, dandadan, dandadan
Dandadan, dandadan, dandadan, dandadan, dandadan

## Descripción

DonDoDontonbori es una aplicación web para descubrir y leer mangas, cómics y novelas gráficas. Permite buscar en el catálogo, consultar detalles y capítulos, guardar favoritos, leer los capítulos (en PDF o por páginas de imagen) directamente desde el navegador, y administrar contenido según el rol del usuario.

## Enlaces

- Frontend desplegado: https://dondodontonbori.onrender.com/
- Backend desplegado: https://dondodontonbori-backend.onrender.com/
- Repositorio: https://github.com/Necross12/DonDoDontonbori

La disponibilidad de los enlaces depende de los servicios externos y de la configuración de Render, MongoDB, Google y AWS.

Las cuentas para probar cada rol están en [Usuarios de prueba](#usuarios-de-prueba).

## Equipo y colaboradores

Esta sección conserva todas las colaboraciones relevantes por materia y responsabilidad dentro del proyecto.

### Jefe del equipo

| Nombre               | Responsabilidad          | Materia                       | LinkedIn      | GitHub                                     |
| -------------------- | ------------------------ | ----------------------------- | ------------- | ------------------------------------------ |
| Diego Orozco Mólgora | Jefe del equipo, QA y QC | Gestión del proyecto, QA y QC | Diego Molgora | [@Necross12](https://github.com/Necross12) |

### Desarrollo

| Nombre                 | Responsabilidad                   | Materia                | LinkedIn               | GitHub                                         |
| ---------------------- | --------------------------------- | ---------------------- | ---------------------- | ---------------------------------------------- |
| Diego Orozco Mólgora   | Desarrollo frontend/backend       | Desarrollo de software | Diego Molgora          | [@Necross12](https://github.com/Necross12)     |
| Gonzalo Celis Elizondo | Desarrollo, arquitectura y diseño | Desarrollo de software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |

### QA

| Nombre               | Responsabilidad             | Materia                                 | LinkedIn      | GitHub                                     |
| -------------------- | --------------------------- | --------------------------------------- | ------------- | ------------------------------------------ |
| Diego Orozco Mólgora | Responsable exclusivo de QA | Aseguramiento de la Calidad de Software | Diego Molgora | [@Necross12](https://github.com/Necross12) |

### QC

Los siguientes integrantes participaron en actividades de Control de Calidad:

| Nombre                 | Responsabilidad           | Materia                                   | LinkedIn               | GitHub                                         |
| ---------------------- | ------------------------- | ----------------------------------------- | ---------------------- | ---------------------------------------------- |
| Diego Orozco Mólgora   | QC y liderazgo del equipo | Pruebas de Software y Calidad de Software | Diego Molgora          | [@Necross12](https://github.com/Necross12)     |
| Gonzalo Celis Elizondo | QC                        | Pruebas de Software y Calidad de Software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |
| Carlos Olmedo          | QC y pruebas              | Pruebas de Software y Calidad de Software | Carlos Olmedo          | [@carloso222](https://github.com/carloso222)   |
| Diego Gómez Ortiz      | QC y pruebas              | Pruebas de Software y Calidad de Software | Diego Gómez Ortiz      | [@DiegoGom05](https://github.com/DiegoGom05)   |
| Rogelio Sosa           | QC y pruebas              | Pruebas de Software y Calidad de Software | —                      | [@Rro0O](https://github.com/Rro0O)             |

### Idea original

| Nombre                 | Contribución               | Materia                | LinkedIn               | GitHub                                         |
| ---------------------- | -------------------------- | ---------------------- | ---------------------- | ---------------------------------------------- |
| Gonzalo Celis Elizondo | Idea original del proyecto | Desarrollo de software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |

### Arquitectura de la aplicación

| Nombre                           | Contribución                  | Materia                  | LinkedIn                         | GitHub                                         |
| -------------------------------- | ----------------------------- | ------------------------ | -------------------------------- | ---------------------------------------------- |
| Gonzalo Celis Elizondo           | Arquitectura de la aplicación | Arquitectura de Software | Gonzalo Celis Elizondo           | [@ingegonzalo](https://github.com/ingegonzalo) |
| David Eduardo Páez Aguilar       | Arquitectura de la aplicación | Arquitectura de Software | David Eduardo Páez Aguilar       | [@Dakewer](https://github.com/Dakewer)         |
| Álvaro Sebastián Orozco González | Arquitectura de la aplicación | Arquitectura de Software | Álvaro Sebastián Orozco González | —                                              |

### Diseño de la aplicación

| Nombre                 | Contribución                           | Materia            | LinkedIn               | GitHub                                         |
| ---------------------- | -------------------------------------- | ------------------ | ---------------------- | ---------------------------------------------- |
| Diego Orozco Mólgora   | Diseño de la aplicación                | Diseño de Software | Diego Molgora          | [@Necross12](https://github.com/Necross12)     |
| Gonzalo Celis Elizondo | Diseño de la aplicación y arquitectura | Diseño de Software | Gonzalo Celis Elizondo | [@ingegonzalo](https://github.com/ingegonzalo) |

### Colaboración académica

| Nombre                      | Materia o colaboración | LinkedIn                    | GitHub |
| --------------------------- | ---------------------- | --------------------------- | ------ |
| Luis Alberto Sánchez Gatica | Te de manzanilla       | Luis Alberto Sánchez Gatica | —      |

## Contenido

- [Enlaces](#enlaces)
- [Equipo y colaboradores](#equipo-y-colaboradores)
- [Requerimientos](#requerimientos)
- [Herramientas utilizadas](#herramientas-utilizadas)
- [Dependencias principales](#dependencias-principales)
- [Ejecución local](#ejecución-local)
- [Pruebas y cobertura](#pruebas-y-cobertura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Mockups y vistas principales](#mockups-y-vistas-principales)
- [Usuarios de prueba](#usuarios-de-prueba)
- [Arquitectura y notas del proyecto](#arquitectura-y-notas-del-proyecto)
- [Rendimiento y accesibilidad (Lighthouse)](#rendimiento-y-accesibilidad-lighthouse)
- [Problemas conocidos](#problemas-conocidos)
- [Alcance por materia](#alcance-por-materia)
- [Contribuir](#contribuir)
- [Historial de entregas académicas](#historial-de-entregas-académicas)

## Requerimientos

### Para desarrollo local

- Node.js `>=20.19.0` (la CI usa Node.js 22).
- npm `10.9.3` o compatible con el `package-lock.json`.
- Acceso a MongoDB para el backend: local o una instancia autorizada.
- Variables de entorno del backend: `MONGO_URI`, `JWT_SECRET` (mínimo 32 caracteres) y `GOOGLE_CLIENT_ID`.
- Para inicio de sesión con Google, configurar un cliente de Google válido (el ID de cliente es público, vive también en `src/environments/environment*.ts`).
- Para subir archivos a S3, configurar además las credenciales y el bucket indicados en [.env.example](./.env.example). La integración con S3 no es necesaria para ejecutar las pruebas Jest, que usan dependencias simuladas.

No se deben incluir credenciales privadas en el repositorio; `.env` está en `.gitignore`.

## Herramientas utilizadas

- Angular CLI para desarrollo y compilación del frontend.
- Node.js, Express y Mongoose para la API.
- MongoDB para persistencia.
- Amazon S3 para almacenar archivos de capítulos.
- Socket.IO para actualizaciones y notificaciones en tiempo real.
- Jest y Supertest para pruebas unitarias y de integración.
- Playwright y playwright-bdd para pruebas de sistema/aceptación y escenarios Gherkin.
- Vitest para los specs Angular existentes en `src/`.
- ESLint, Prettier y Husky para calidad y consistencia del código.
- Git y GitHub; GitHub Actions ejecuta verificaciones en push y pull requests.

SonarQube no forma parte del workflow de pruebas requerido. Se conservan en el proyecto algunas configuraciones y scripts históricos opcionales de calidad, pero el pipeline Jest se limita a pruebas y cobertura.

## Dependencias principales

Las versiones exactas están fijadas en [package-lock.json](./package-lock.json); las dependencias directas se declaran en [package.json](./package.json).

| Grupo                | Dependencias principales                                                                                      | Uso                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Aplicación           | `@angular/*`, `rxjs` (estilos propios en SCSS e íconos SVG en línea)                                          | Interfaz web                                               |
| Backend              | `express`, `mongoose`, `cors`, `helmet`, `express-rate-limit`, `jsonwebtoken`, `bcryptjs`, `zod`, `multer`    | API, autenticación, validación, permisos y archivos        |
| Integraciones        | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `google-auth-library`, `socket.io`, `socket.io-client` | S3, Google y tiempo real                                   |
| Pruebas              | `jest`, `ts-jest`, `supertest`, `mongodb-memory-server`, `@playwright/test`, `playwright-bdd`, `vitest`       | Pruebas unitarias, integración, aceptación y specs Angular |
| Desarrollo y calidad | `typescript`, `tsx`, `eslint`, `typescript-eslint`, `prettier`, `husky`, `concurrently`, `dotenv`             | Tipado, ejecución, formato, hooks y configuración          |

## Ejecución local

### 1. Instalar

```bash
npm install
```

Para instalaciones reproducibles (CI o una copia limpia del proyecto):

```bash
npm ci
```

No ejecutes `npm install` y `npm ci` como pasos consecutivos: usa `npm ci` cuando quieras instalar exactamente lo registrado en el lockfile.

### 2. Configurar variables de entorno

Copia `.env.example` a `.env` en la raíz y sustituye los valores de ejemplo por valores locales válidos.

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

**Backend** (solo en `.env`, nunca en el repositorio):

| Variable                | Descripción                                                           |
| ----------------------- | --------------------------------------------------------------------- |
| `MONGO_URI`             | Cadena de conexión a MongoDB                                          |
| `JWT_SECRET`            | Secreto de firma JWT de al menos 32 caracteres; mantener privado      |
| `GOOGLE_CLIENT_ID`      | Cliente de Google Identity usado por la aplicación                    |
| `CORS_ORIGIN`           | Origen autorizado del frontend; por defecto `http://localhost:4200`   |
| `AWS_REGION`            | Región del bucket de S3                                               |
| `AWS_ACCESS_KEY_ID`     | Llave del usuario IAM con permisos mínimos sobre el bucket            |
| `AWS_SECRET_ACCESS_KEY` | Secreto de la llave anterior                                          |
| `AWS_BUCKET_NAME`       | Nombre del bucket (ver [Archivos y Amazon S3](#archivos-y-amazon-s3)) |

`PORT` y `JWT_EXPIRES_IN` tienen valores predeterminados en el backend. `TRUST_PROXY` (opcional) indica cuántos proxies hay delante de la API para que el límite de intentos de inicio de sesión cuente la IP real de cada cliente; en Render vale `1` sin configurarlo (Render define `RENDER=true`) y en local vale `0`.

**Cliente** (`scripts/set-env.mjs` las convierte en `src/environments/*.ts`):

| Variable           | Descripción                              |
| ------------------ | ---------------------------------------- |
| `API_URL`          | API secundaria (json-server, heredada)   |
| `AUTH_URL`         | API de autenticación y cómics            |
| `REALTIME_URL`     | Servidor Socket.IO                       |
| `GOOGLE_CLIENT_ID` | Inicio de sesión con Google (es público) |

Nunca compartas ni subas los valores reales de `.env`.

### 3. Iniciar frontend y backend

```bash
npm run dev
```

Esto inicia la API y el frontend Angular. Abre http://localhost:4200/. El backend requiere que MongoDB y las variables obligatorias estén configurados.

Para iniciar cada proceso por separado:

```bash
npm run api:auth
npm start
```

`npm start` (y `npm run build`) generan los archivos de entorno del frontend mediante `scripts/set-env.mjs`. El comando `npm run api` inicia el json-server heredado en el puerto 3001 y no es necesario para el flujo normal con la API Express.

### 4. Probar el build de producción (SSR) en local

Es el modo que se usa para medir con Lighthouse: sirve el build de producción con el servidor SSR (`src/server.ts`, que comprime las respuestas), no el servidor de desarrollo. En PowerShell, con dos terminales:

```powershell
# Terminal 1: backend
npx tsx backend/src/app.ts

# Terminal 2: build de producción y servidor SSR en http://localhost:4200
$env:NODE_ENV = "production"; npm run build
$env:PORT = "4200"; npm run serve:ssr:DonDoDontonbori
```

### Comandos útiles

```bash
npm run build                    # compilar Angular
npm run seed                     # cargar datos iniciales (y usuarios/tags de prueba) en la base configurada
npm run test                     # Jest (unitarias e integración) y luego Playwright
npm run test:unit                # solo unitarias Jest
npm run test:integration         # solo integración Jest
npm run test:jest -- --ci        # Jest con cobertura
npm run test:playwright          # aceptación Playwright y escenarios Gherkin (API local en memoria)
npm run e2e                      # e2e Playwright contra la API real (requiere .env.e2e)
npm run e2e:report               # abrir el reporte HTML de las e2e
npm run test:angular -- --watch=false   # specs Angular/Vitest
npm run lint                     # ESLint
npm run test:docs                # generar reportes de Jest y Playwright
npm run test:docs:jest           # abrir el reporte de cobertura de Jest
npm run test:docs:playwright     # abrir el reporte de Playwright (Ctrl+C para cerrarlo)
npm run test:docs:abrir          # abrir los dos reportes
```

La primera ejecución de Playwright puede necesitar instalar Chromium:

```bash
npx playwright install chromium
```

### Scripts de verificación (archivos y tiempo real)

```bash
node scripts/check-s3.mjs                                       # prueba escritura, lectura y borrado en S3
node scripts/check-realtime.mjs http://localhost:3000 <token>   # prueba el socket con un JWT (se copia de Local Storage tras iniciar sesión)
```

### Comandos básicos de Angular CLI (referencia general)

El proyecto se generó originalmente con [Angular CLI](https://github.com/angular/angular-cli) versión 21.2.26. Estos comandos siguen siendo útiles como referencia (también para otras materias que usan Angular), aunque el flujo normal del proyecto usa los scripts de `npm` de arriba:

```bash
ng serve                           # servidor de desarrollo equivalente a npm start
ng generate component nombre       # generar un componente
ng generate --help                 # ver todos los schematics disponibles (components, directives, pipes...)
ng build                           # compilar (salida en dist/)
ng test                            # pruebas unitarias con Vitest
ng e2e                             # Angular CLI no trae framework e2e por defecto
```

## Pruebas y cobertura

Las pruebas principales del curso están en `test/`:

- `test/unitarias/`: Jest, pruebas de lógica, componentes, servicios, guards y validadores.
- `test/integracion/`: Jest y Supertest contra la API con MongoDB en memoria.
- `test/aceptacion/`: Playwright, Page Objects y escenarios BDD en archivos `.feature`.
- `test/rendimiento/`: planes JMeter y evidencias de carga, estrés y picos.
- `test/milestones/`: estrategia, plan, casos, matriz de trazabilidad y resultados.
- `test/compartido/`: datos y utilidades compartidos por las suites.

El workflow valida el resumen global de cobertura generado por Jest: mínimo 90% de líneas y 85% de ramas. Además, Jest conserva umbrales individuales de 80% para líneas, ramas, funciones y sentencias en los archivos enumerados en `jest.config.js`. El workflow falla si no se cumple cualquiera de las dos validaciones.

El workflow `.github/workflows/jest.yml` ejecuta Jest con cobertura en pull requests hacia `main` y en push a `main`. El reporte se publica como artefacto del workflow. Playwright y ESLint tienen workflows separados; los specs Angular con Vitest también se ejecutan en CI. El workflow `.github/workflows/ci.yml` reúne en cada pull request hacia `main` la instalación, el lint, el build de producción y las pruebas unitarias y de componentes; un PR con ese workflow en rojo no se fusiona. Los reportes locales de Jest y Playwright se generan bajo `docs/` (`docs/jest/`, `docs/playwright/`, `docs/capturas/`, `docs/e2e-report/`) y no se versionan; sí se versionan `docs/lighthouse/` y `docs/evidencias/` (capturas finales para el documento del proyecto y el reporte de Pruebas de Software).

Para más detalle sobre la organización, los datos de prueba y la matriz, consulta [test/README.md](./test/README.md) y [test/milestones/M3/README.md](./test/milestones/M3/README.md). La estrategia, los criterios de salida y la matriz de trazabilidad están en `test/milestones/M3/`; los resultados de rendimiento disponibles están en `test/milestones/M7/performance-results.md` (sus mediciones locales no deben interpretarse como resultados de producción).

### Cómo correr cada tipo de prueba

| Tipo                        | Herramienta                 | Comando                                 | Contra qué corre                                         |
| --------------------------- | --------------------------- | --------------------------------------- | -------------------------------------------------------- |
| Unitarias y de componentes  | Jest                        | `npm run test:unit`                     | Respuestas de la API simuladas (`HttpTestingController`) |
| Cobertura                   | Jest                        | `npm run test:coverage`                 | Igual que las unitarias, más integración                 |
| Integración del backend     | Jest + Supertest            | `npm run test:integration`              | API con MongoDB en memoria                               |
| Aceptación (BDD)            | Playwright + playwright-bdd | `npm run test:playwright`               | API con MongoDB en memoria (la levanta Playwright)       |
| **e2e (Entrega 5)**         | Playwright                  | `npm run e2e`                           | **API real** (`E2E_API_URL`)                             |
| Specs generados por Angular | Vitest                      | `npm run test:angular -- --watch=false` | Sin red                                                  |

`npm test` corre Jest (unitarias e integración) y después la aceptación de Playwright; no incluye las e2e contra la API real.

### Pruebas e2e contra la API real

1. Copia `.env.e2e.example` a `.env.e2e` (está en `.gitignore`) y llena:
   - `E2E_BASE_URL`: la aplicación (`https://dondodontonbori.onrender.com` o `http://localhost:4200`).
   - `E2E_API_URL`: el **backend** (`https://dondodontonbori-backend.onrender.com` o `http://localhost:3000`), no la URL del frontend.
   - Correo y contraseña de un usuario de cada rol (ver [Usuarios de prueba](#usuarios-de-prueba)).
2. Datos previos: los tres usuarios deben existir en esa API y debe haber al menos un tag.
3. Si la API está en Render, ábrela una vez antes para despertarla.
4. `npx playwright install chromium` (solo la primera vez), luego `npm run e2e` y `npm run e2e:report`.

Los cuatro flujos (CRUD, sesión y redirección, permisos y tiempo real), cómo crean y limpian sus datos y sus limitaciones están en [test/README.md › Pruebas e2e contra la API real](./test/README.md#pruebas-e2e-contra-la-api-real). Todos corren contra la API real; ninguno usa el servidor de prueba.

## Estructura del proyecto

```text
.
├── .github/workflows/       # GitHub Actions
├── api/                     # Datos del json-server heredado
├── backend/
│   └── src/                 # API Express, controladores, modelos y middleware
├── docs/
│   ├── evidencias/          # Capturas finales para el documento y el reporte de Pruebas de Software
│   └── lighthouse/          # Reportes de Lighthouse (JSON, HTML y capturas)
├── public/
│   ├── comics/              # Portadas y archivos públicos de cómics
│   └── recursos/            # Recursos gráficos
├── scripts/                 # Scripts de configuración y verificación
├── src/
│   ├── app/                 # Aplicación Angular
│   └── environments/        # Configuración generada para Angular
├── test/
│   ├── aceptacion/
│   ├── compartido/
│   ├── e2e/                 # e2e contra la API real (playwright.e2e.config.ts)
│   ├── integracion/
│   ├── milestones/
│   ├── rendimiento/
│   └── unitarias/
├── angular.json             # Configuración Angular
├── jest.config.js           # Proyectos Jest y umbrales de cobertura
├── package.json              # Scripts y dependencias
├── playwright.config.ts     # Configuración Playwright/BDD
└── README.md
```

`dist/`, `node_modules/`, los reportes generados y los archivos `.env` son artefactos locales; no deben incluirse como cambios de código ni subir credenciales.

## Mockups y vistas principales

No se encontraron mockups reales de las vistas principales dentro del repositorio. Las imágenes actuales en `public/comics/` son portadas de contenido y `public/recursos/portada-default.png` es una imagen de respaldo; no se presentan aquí como mockups de interfaz.

Cuando el equipo incorpore mockups o capturas de las vistas principales, guárdalos en una carpeta identificada (por ejemplo, `docs/mockups/`) y enlázalos aquí con una breve descripción. No se agregan imágenes inventadas ni capturas que no estén disponibles.

## Usuarios de prueba

Se crean con `npm run seed` (solo en entornos de desarrollo):

| Rol           | Correo                  | Contraseña       |
| ------------- | ----------------------- | ---------------- |
| Administrador | `admin@dondo.test`      | `Admin12345`     |
| Publicador    | `publicador@dondo.test` | `Publisher12345` |
| Lector        | `lector@dondo.test`     | `Reader12345`    |

## Arquitectura y notas del proyecto

### Frontend y catálogo

El frontend está desarrollado con Angular. Los modelos del dominio, repositorios, servicios y componentes separan la presentación del acceso a datos:

- `shared/repositories/`: contrato (`ComicRepository`) e implementación HTTP (`HttpComicRepository`, registrada en `app.config.ts`). Es el único lugar con HTTP.
- `shared/api/`: DTOs, mapper de cómics (`comic.mapper.ts`), `ApiError` e interceptor global de errores.
- `shared/services/comic-store.ts`: estado con signals (lista, estado de carga, error) y mutaciones.
- `shared/utils/load-resource.ts`: carga de un recurso por ruta con estados de carga, error y reintento.

La búsqueda y paginación del catálogo se procesan en el cliente sobre los cómics cargados (catálogo pequeño). El json-server (`api/db.json`) pertenece a una etapa anterior y `npm run api` se conserva como utilidad opcional, no como backend principal.

La aplicación presenta estados de carga, error y vacío con `app-data-state`; éxito o fallo de las operaciones se muestra con toasts. `ComicForm` se usa para crear y editar cómics (un solo componente reactivo, en `/panel/comics/nuevo` y `/panel/comics/:id/editar`); incluye validaciones de campos obligatorios, longitudes, `noBlank`, `publicAsset` (ruta y extensión válidas), `minSelected` (mínimo 1 género), `namesList` y un validador asíncrono `uniqueComicId`. El botón se deshabilita mientras se guarda. El guard `pendingChangesGuard` advierte al salir de un formulario con cambios sin guardar.

### Backend, autenticación y permisos

API propia en Node/Express (`backend/`) con MongoDB (Mongoose) y JWT. Se eligió porque el proyecto ya usa MongoDB y Google Identity Services, y porque permite **validar el rol en el servidor**: ocultar un botón en Angular no sustituye la autorización de la API, que responde 401/403 según corresponda.

- Contraseñas con hash **bcrypt** (12 rondas). Nunca se guardan ni se devuelven en texto plano.
- Login con credenciales locales y con **Google** (el frontend manda el ID token y la API lo valida con `google-auth-library`).
- Entradas validadas con **Zod** (esquemas `strict`, solo strings) y `sanitizeFilter` de Mongoose contra inyección NoSQL.
- `helmet`, `cors` con lista de orígenes y `express-rate-limit` en login/registro/google.
- Un usuario nuevo tiene rol `reader`; `publisher` y `admin` son roles privilegiados (se asignan desde MongoDB o por un admin en `/panel/usuarios`).

**Token**: JWT firmado HS256, dura 72 horas por defecto y contiene el id de usuario (`sub`) y una versión de token (`tv`); el rol se consulta en MongoDB en cada petición, no se confía en un rol incluido en el token — así, un cambio de rol o una suspensión tienen efecto inmediato. Cerrar sesión sube el `tokenVersion` en la base de datos, así el token deja de servir aunque no haya vencido. El frontend guarda el token en `localStorage` (`dondo.token`); al recargar, llama a `GET /auth/me` para recuperar el usuario y el rol **antes** de la primera navegación, y lo envía con el interceptor de autenticación (`authInterceptor`, solo hacia las APIs propias). `errorInterceptor` es el único lugar donde se maneja el 401 (limpia sesión y manda a `/login?returnUrl=…`) y donde se arma el mensaje del 403.

Sin sesión, la API responde 401; sin permiso, responde 403.

#### Roles y permisos

`permissionGuard` cumple dos funciones en las rutas protegidas: primero exige una sesión autenticada y después, si la ruta declara `roles`, comprueba que el rol de la sesión esté permitido. Si falla la autenticación redirige a `/login` conservando la URL de retorno; si falla el rol, redirige a `/acceso-denegado`.

| Acción                                      | Visitante | Lector (`reader`) | Publicador (`publisher`) | Admin (`admin`) |
| ------------------------------------------- | :-------: | :---------------: | :----------------------: | :-------------: |
| Ver catálogo, detalle y capítulos           |     ✘     |         ✔         |            ✔             |        ✔        |
| Usar favoritos                              |     ✘     |         ✔         |            ✔             |        ✔        |
| Entrar al panel y crear cómics              |     ✘     |         ✘         |            ✔             |        ✔        |
| Editar cómics                               |     ✘     |         ✘         |     ✔ (solo propios)     | ✔ (cualquiera)  |
| Eliminar cómics y administrar tags/usuarios |     ✘     |         ✘         |            ✘             |        ✔        |

> La fila "Ver catálogo..." aplica también al visitante (✔); el resto de la tabla es correcta tal cual. Dentro de "administrar tags/usuarios" quedan: crear/renombrar/eliminar tags, ver usuarios, cambiar rol y suspender — todas exclusivas de `admin`.

### Rutas principales de la API

| Método                  | Ruta                                            | Acceso                     |
| ----------------------- | ----------------------------------------------- | -------------------------- |
| `POST`                  | `/auth/register`, `/auth/login`, `/auth/google` | Público                    |
| `GET`                   | `/auth/me`                                      | Sesión                     |
| `POST`                  | `/auth/logout`                                  | Sesión                     |
| `PATCH`                 | `/users/me`                                     | Sesión                     |
| `GET`                   | `/users`, `/users/:id`                          | Admin                      |
| `PATCH`                 | `/users/:id/role`, `/users/:id/status`          | Admin                      |
| `DELETE`                | `/users/:id`                                    | Admin                      |
| `GET`                   | `/comics`, `/comics/:id`                        | Público                    |
| `GET`                   | `/comics/:id/portada`                           | Público                    |
| `POST`                  | `/comics`                                       | Publicador o admin         |
| `PATCH`                 | `/comics/:id`                                   | Dueño (publicador) o admin |
| `DELETE`                | `/comics/:id`                                   | Admin                      |
| `GET`                   | `/tags`                                         | Público                    |
| `POST`/`PATCH`/`DELETE` | `/tags…`                                        | Admin                      |
| `GET`/`PATCH`           | `/notifications…`                               | Sesión                     |
| `GET`/`POST`/`DELETE`   | `/favorites…`                                   | Sesión                     |

Los errores HTTP se presentan con mensajes consistentes: 400/422 para datos inválidos, 401 para sesión faltante o no válida, 403 para permisos insuficientes, 404 para recursos inexistentes y 5xx para fallos del servidor. La aplicación traduce estos códigos a mensajes de interfaz (0 = no se pudo conectar; 400/422 = datos no válidos; 404 = recurso inexistente; 409 = registro duplicado; 5xx = error del servidor); la capa de API centraliza ese mapeo.

#### Contrato de cómics

| Método   | Ruta                  | Función                                                               |
| -------- | --------------------- | --------------------------------------------------------------------- |
| `GET`    | `/comics`             | Lista cómics                                                          |
| `GET`    | `/comics/:id`         | Obtiene el detalle                                                    |
| `GET`    | `/comics/:id/portada` | Imagen de la portada subida desde el panel (binaria, caché de un año) |
| `POST`   | `/comics`             | Crea un cómic con el permiso requerido                                |
| `PATCH`  | `/comics/:id`         | Actualiza sus campos                                                  |
| `DELETE` | `/comics/:id`         | Elimina un cómic (admin)                                              |

El modelo incluye `id` (slug), `title` (3–80 caracteres), `description` (20–500), `cover`, `publisher`, `status` (`ongoing`, `paused` o `completed`), `genres` (al menos uno), `involved` (escritores y artistas) y `chapters`. Los capítulos incluyen número, título y referencia al PDF o a sus páginas.

#### Capas de datos y formularios

- Los repositorios concentran el acceso HTTP; los servicios mantienen el estado de la aplicación.
- Los DTOs y mappers convierten las respuestas de la API a modelos del frontend.
- El formulario `ComicForm` valida campos obligatorios, longitudes, nombres, rutas/extensiones permitidas y selección mínima de géneros.
- Los estados de carga, error y vacío se presentan en la interfaz; las operaciones muestran un resultado de éxito o error.

### Archivos y Amazon S3

Las portadas se sirven desde los recursos configurados para el proyecto; los capítulos se pueden almacenar en S3 y sus URLs se asocian al cómic en MongoDB. Las credenciales de S3 se configuran únicamente como variables de entorno. El backend limita tipo y tamaño de los archivos antes de subirlos; la interfaz muestra validación, progreso y resultado.

Configuración del bucket:

- Bucket `dondodontonbori-bucket` en `us-east-1`, con ACLs deshabilitadas.
- **Lectura pública** solo de la carpeta `comics/` mediante política de bucket (`s3:GetObject`), para que las miniaturas y el lector carguen con la URL directa.
- **CORS** para el origen del frontend (`GET`, `HEAD`), necesario para el botón Descargar; al desplegar hay que agregar también el dominio del front en producción.
- El backend usa un usuario IAM con permisos mínimos (`s3:PutObject` y `s3:DeleteObject` sobre `comics/*`).
- Las llaves van solo en el `.env` local; `.env` está en `.gitignore`.

Límites de subida: imágenes de hasta 8 MB cada una y hasta 80 páginas por capítulo, o un PDF de hasta 50 MB (coinciden con los del backend, `multer.ts`). El cliente valida tipo y tamaño antes de enviar y muestra el motivo del rechazo, vista previa para imágenes, barra y porcentaje de progreso (`HttpClient` con `reportProgress`; se usa XHR porque `fetch` no reporta el progreso de subida), cancelación y mensaje de éxito o error.

Visualización: miniatura (primera página) si es de imágenes; si es PDF, nombre, tipo y tamaño. Acciones: **Abrir** (lector) y **Descargar** (el PDF, o todas las páginas del capítulo). **Eliminar** pide confirmación y borra también los objetos de S3. Solo el **dueño del cómic o un admin** pueden subir, reordenar o eliminar: el cliente lo oculta y el backend lo exige (responde 403). Todas las peticiones están en la capa de servicios (`HttpChapterRepository`, `FileService`) y llevan el token por `authInterceptor`.

Rutas de capítulos:

| Método   | Ruta                             | Cuerpo                                   | Función                     |
| -------- | -------------------------------- | ---------------------------------------- | --------------------------- |
| `POST`   | `/comics/:id/capitulos/imagenes` | multipart: `number`, `title`, `images[]` | Subir páginas como imágenes |
| `POST`   | `/comics/:id/capitulos/pdf`      | multipart: `number`, `title`, `pdf`      | Subir un capítulo PDF       |
| `PATCH`  | `/comics/:id/capitulos/orden`    | `{ order: number[] }`                    | Cambiar el orden            |
| `DELETE` | `/comics/:id/capitulos/:number`  | —                                        | Eliminar capítulo           |

Cada capítulo puede traer `fileName` y `size` (bytes); los capítulos anteriores a la entrega de archivos no los tienen y la interfaz muestra "—".

### Tiempo real y notificaciones

Socket.IO mantiene una conexión central asociada a la sesión (`src/app/shared/services/realtime/realtime.ts`). Se abre al iniciar sesión enviando el JWT en `handshake.auth.token` y se cierra al cerrar sesión; el servidor valida el token (`backend/src/core/socketAuth.ts`) y rechaza conexiones sin token válido. Reconexión automática (1 s a 5 s, sin límite de intentos): al reconectar emite `reconnected$` y cada vista se resincroniza (lista de cómics, detalle, gestor de capítulos) y vuelve a unirse a la sala del cómic. Un indicador en el header muestra Conectado, Reconectando o Desconectado (con botón Reintentar). Los componentes no usan `socket.io` directamente: usan `realtime.on(evento)` con `takeUntilDestroyed()`; los listeners viven una sola vez en servicios raíz, así que no se duplican al navegar. Sin conexión, las acciones que la necesitan (subir, reordenar y eliminar capítulos) muestran un aviso.

Funcionalidades en vivo: el catálogo y "Mis cómics" se actualizan cuando otro usuario crea, edita o elimina un cómic; aviso al agregarse un capítulo; contador de personas leyendo.

#### Contrato de eventos

| Evento                                              | Emisor                | Payload                                    | Efecto                                      |
| --------------------------------------------------- | --------------------- | ------------------------------------------ | ------------------------------------------- |
| `comic:join` / `comic:leave`                        | Cliente               | `string` (id del cómic)                    | Entra o sale de la sala `comic:<id>`.       |
| `comic:viewers`                                     | Servidor              | `{ count: number }`                        | Actualiza "N leyendo ahora".                |
| `comic:chapter-added`                               | Servidor (a la sala)  | `{ comicId, chapter }`                     | Toast y recarga del detalle del cómic.      |
| `comic:created` / `comic:updated` / `comic:deleted` | Servidor (a todos)    | `{ comic }` / `{ comic }` / `{ id }`       | Sincroniza las listas y el gestor abiertos. |
| `notification:new`                                  | Servidor (al usuario) | `{ id, type, payload, readAt, createdAt }` | Toast, contador y lista de notificaciones.  |

`notification:new` llega solo a quien le corresponde, porque cada conexión entra a la sala `user:<id>`:

| `type`              | Quién la recibe                                                     | `payload`                                              |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| `new_chapter`       | Quien tiene el cómic en favoritos, menos quien publicó el capítulo. | `{ comicId, comicTitle, chapterNumber, chapterTitle }` |
| `role_changed`      | La persona a la que se le cambió el rol.                            | `{ role }`                                             |
| `account_suspended` | La persona suspendida (después se cierran sus conexiones).          | `{}`                                                   |

Todas se guardan en la colección `notifications`: quien no está conectado las ve al volver. Si se está en el detalle del cómic, no se repite el toast de capítulo nuevo. La campanita del encabezado muestra las no leídas y abre un panel con las 6 más recientes; "Ver más" lleva a `/notificaciones`. Pasar el cursor (o enfocar, o hacer clic) marca como leída; clic en un capítulo nuevo abre el cómic.

| Método y ruta                   | Respuesta                                             |
| ------------------------------- | ----------------------------------------------------- |
| `GET /notifications`            | Las 100 (curso: 100) más recientes de la cuenta       |
| `PATCH /notifications/:id/read` | La notificación leída (404 si no es de quien la pide) |
| `PATCH /notifications/read-all` | `{}`                                                  |

Todas requieren sesión (401). Se borran al eliminar el cómic o el usuario.

Limitaciones conocidas: los visitantes sin sesión no reciben el contador de lectores ni eventos en vivo; algunos cómics antiguos pueden no tener dueño asignado; la descarga de capítulos en imágenes baja una página a la vez. Asegúrate de mantener el CORS de S3 actualizado con el origen desplegado del frontend (no solo el de desarrollo).

### Calidad y flujo de trabajo

ESLint y Prettier mantienen consistencia; Husky puede ejecutar validaciones locales. GitHub Actions valida Jest/cobertura, Playwright, ESLint, specs Angular y conventional commits en los flujos configurados. Los workflows de calidad y pruebas son independientes: SonarQube no es un requisito del workflow Jest.

### Etapa anterior: API simulada con json-server

En una entrega anterior, el catálogo se conectaba a json-server (`api/db.json`) y `ComicRepository` aislaba el origen de datos, con `HttpComicRepository` como implementación registrada en `app.config.ts`. El contrato de esa API simulada era:

| Método   | Ruta             | Función                                         |
| -------- | ---------------- | ----------------------------------------------- |
| `GET`    | `/comics`        | Lista de cómics                                 |
| `GET`    | `/comics/:id`    | Detalle de un cómic                             |
| `GET`    | `/comics?id=:id` | Búsqueda por id usada por el validador anterior |
| `POST`   | `/comics`        | Crear                                           |
| `PATCH`  | `/comics/:id`    | Editar campos                                   |
| `DELETE` | `/comics/:id`    | Eliminar                                        |

**Por qué json-server:** permitía tener un CRUD REST real (GET/POST/PATCH/DELETE) a partir de un solo archivo sin escribir un backend, para que el equipo se concentrara en la capa de datos, los formularios y los estados de la UI. No servía para producción: no validaba, no autenticaba y no manejaba concurrencia.

Plan de migración que se siguió hacia la API real: (1) la app solo dependía de la clase abstracta `ComicRepository`; (2) se ajustó `environment.apiUrl` y se adaptaron rutas y formas de respuesta en `HttpComicRepository`/`comic.mapper.ts`, manteniendo el mismo contrato; (3) `ApiError` y el interceptor ya traducían los códigos HTTP estándar, así que la UI no cambió; (4) la búsqueda y paginación, hechas en el cliente para un catálogo pequeño, se moverían al servidor (`?_page&_limit&q`) si el catálogo creciera, tocando solo `ComicStore`.

Ese servicio no autenticaba ni validaba permisos y no es el backend principal actual; `api/db.json` y `npm run api` se conservan como material/utilidad heredada. La API Express actual centraliza validación, autorización y persistencia.

## Rendimiento y accesibilidad (Lighthouse)

Metas en modo móvil con build de producción: **Accesibilidad ≥ 90** y **Rendimiento ≥ 80**. La metodología, el proceso y las mediciones pendientes están en [docs/lighthouse/README.md](docs/lighthouse/README.md). Los JSON y capturas están en `docs/lighthouse/resultados/` y `docs/lighthouse/capturas/`.

### Comparación controlada final (05/12/2026; mismo entorno, tres corridas)

Para cerrar la comparación que faltaba se midieron **antes** (commit `b1c9582`, previo a las optimizaciones 5 y 6) y **después** (esta rama) en el mismo entorno: build de producción con SSR en `localhost:4200`, la API real de `backend/` con MongoDB en memoria (`test/compartido/entorno-local.ts`, 103 cómics) y, además, las **dos portadas reales de producción en base64** (Scott Pilgrim y Ben 10, ~430 kB) cargadas por la API. Lighthouse 13.7.0 por CLI, móvil (throttling simulado), sin sesión, tres corridas por vista; se guardó la corrida mediana.

| Vista                                     | Fase    | Perf. (3 corridas) | Acc. | Best practices | SEO |   FCP |   LCP |   TBT | CLS |
| ----------------------------------------- | ------- | -----------------: | ---: | -------------: | --: | ----: | ----: | ----: | --: |
| `/catalogo`                               | Antes   |         74, 74, 74 |   98 |            100 |  83 | 2,3 s | 6,7 s |  0 ms |   0 |
| `/catalogo`                               | Después |     **97, 97, 97** |  100 |            100 | 100 | 0,7 s | 2,6 s | 10 ms |   0 |
| `/comics/scott-pilgrim-vs-the-world-prod` | Antes   |         99, 99, 99 |  100 |            100 |  83 | 1,7 s | 1,7 s |  0 ms |   0 |
| `/comics/scott-pilgrim-vs-the-world-prod` | Después |  **100, 100, 100** |  100 |            100 | 100 | 0,6 s | 0,6 s | 10 ms |   0 |

| Peso transferido con los mismos datos          | Antes                    | Después                | Cambio      |
| ---------------------------------------------- | ------------------------ | ---------------------- | ----------- |
| `GET /comics` (sin comprimir / gzip)           | 576,0 kB / 324,2 kB      | 150,3 kB / **3,5 kB**  | **−98,9 %** |
| HTML SSR de `/catalogo` (sin comprimir / gzip) | 649,3 kB / 335,7 kB      | 198,5 kB / **10,1 kB** | **−97,0 %** |
| `GET /comics` en producción (Render, 3 cómics) | 440 kB (328 kB con gzip) | ~3 kB (estimado)       | —           |

Evidencia: `docs/lighthouse/resultados/{antes,despues}/{antes,despues}-local-{catalogo,detalle}.{json,html}` y `docs/lighthouse/capturas/{antes,despues}/…-local-….png`. La medición de producción ("después · Render") se hace después del despliegue; ver [docs/lighthouse/README.md](docs/lighthouse/README.md#mediciones-pendientes).

Con esto, **las dos vistas cumplen las dos metas** (Rendimiento ≥ 80 y Accesibilidad ≥ 90). El panel (`/panel/tags`) requiere sesión y se renderiza solo en el cliente; su medición sigue pendiente con la misma metodología.

### Por qué bajó el rendimiento entre la primera y la segunda versión

En la primera versión las portadas eran archivos de `public/comics/`. En la segunda se agregó la subida de portadas desde el panel, que las guardaba como data URL base64 **dentro del documento del cómic**. Desde entonces cada respuesta de `/comics` (y cada evento de tiempo real) llevaba todas las portadas completas: en producción, 436 kB de los 440 kB de `/comics` eran las dos portadas. Además, el SSR incrusta esa respuesta en el HTML (transfer state), así que el HTML de `/catalogo` también cargaba las imágenes, el navegador no podía cachearlas ni diferirlas, y el base64 casi no se comprime (gzip solo bajaba de 440 a 328 kB). Las optimizaciones 5 y 6 lo corrigen.

### Resultados de la primera medición (04/12/2026; una corrida por archivo; móvil)

Los archivos actuales `antes` son de Render y los `despues` son de localhost:4200. No hay reportes de las otras dos combinaciones (antes-local y después-Render), así que las columnas no son una comparación controlada del mismo entorno ni una mediana.

| Vista                                       | Fase / entorno  | Perf. | Acc. | Best practices | SEO |   FCP |    LCP |    TBT |   CLS |
| ------------------------------------------- | --------------- | ----: | ---: | -------------: | --: | ----: | -----: | -----: | ----: |
| `/comics/scott-pilgrim-vs-the-world/leer/3` | Antes · Render  |    70 |  100 |            100 |  82 | 1,8 s |  4,1 s | 590 ms | 0,064 |
| `/comics/scott-pilgrim-vs-the-world/leer/3` | Después · local |    66 |  100 |            100 |  82 | 3,3 s |  3,3 s | 650 ms | 0,068 |
| `/catalogo`                                 | Antes · Render  |    65 |   98 |            100 |  83 | 1,9 s |  4,9 s | 640 ms |     0 |
| `/catalogo`                                 | Después · local |    43 |   98 |            100 |  83 | 6,6 s | 14,2 s | 620 ms |     0 |
| `/panel/tags`                               | Antes · Render  |    73 |  100 |            100 |  82 | 1,9 s |  3,3 s | 740 ms |     0 |
| `/panel/tags`                               | Después · local |    56 |  100 |            100 |  82 | 3,0 s |  7,1 s | 600 ms |     0 |

Fuente: `docs/lighthouse/resultados/{antes,despues}/{comic,catalogo,tag}.json` (04/12/2026; Lighthouse 13.5.0, Chrome 158, móvil, throttling simulado). Las categorías se expresan sobre 100; FCP, LCP, TBT y CLS usan el valor mostrado por Lighthouse (`displayValue`). Los informes incluyen **LCP** y **CLS**, pero no la auditoría **INP**. **TBT no es un Core Web Vital**; es una métrica de laboratorio, no un sustituto de INP. No hay evidencia timespan de INP en los archivos actuales.

En estos seis informes, Accesibilidad cumple la meta ≥ 90; Rendimiento queda por debajo de ≥ 80 en todos. La puntuación de Rendimiento local es menor en las tres páginas; el LCP local mejora en el lector, pero empeora en catálogo y tags. La comparación mezcla entornos y solo tiene una corrida por informe. Dado que la máquina local puede estar saturada, esas diferencias pueden ser ruido y **no demuestran una regresión**. Para una conclusión antes/después hay que repetir las mismas páginas y categorías en ambos entornos bajo condiciones comparables.

### Por qué Rendimiento no llegaba a 80 (primera medición)

> Análisis de la primera medición (04/12). Las causas 1 y 4 se corrigieron con las optimizaciones 4, 5 y 6; ver la [comparación controlada final](#comparación-controlada-final-05122026-mismo-entorno-tres-corridas).

La meta de Accesibilidad (≥ 90) se cumple en las tres vistas. La de Rendimiento (≥ 80) no se cumple en ninguna. Las causas que muestran los reportes y la revisión del código son:

1. **Portadas en base64 dentro del JSON de `/comics`.** Las portadas subidas desde el panel se guardan como data URL (hasta ~1 MB cada una) en el documento del cómic. El catálogo descarga todas en una sola respuesta antes de pintar, lo que retrasa el LCP. El navegador no puede cachearlas ni cargarlas en diferido. Corregirlo requiere cambiar la API para subirlas a S3 como los capítulos; queda en [Problemas conocidos](#problemas-conocidos).
2. **Plan gratuito de Render.** El servicio tiene poca CPU y se duerme tras 15 minutos sin uso. La primera petición puede tardar decenas de segundos y el SSR responde más lento que en una máquina local.
3. **Lighthouse móvil simula un teléfono de gama media con red 4G lenta.** El JavaScript inicial que la app necesita desde el arranque (Angular, router, `socket.io-client`, sesión y notificaciones) pesa por sí solo cerca de 130 kB transferidos, y eso genera el TBT de 600–740 ms que se ve en los reportes.
4. **Respuestas sin comprimir en local.** Render comprime en su proxy (en el reporte "antes", `main.js` de 526 kB viajó en 160 kB), pero el servidor SSR local no comprimía nada. En el reporte "después" (local), Lighthouse marca _Ninguna compresión aplicada_ y el HTML de `/catalogo` pesó **926 kB**, porque el SSR incrusta en la página la respuesta de `/comics` con las portadas en base64. Esto explica buena parte de por qué el "después" local salió peor que el "antes" en Render. La optimización 4 lo corrige.

### Optimización 1 · Carga diferida de rutas con `loadComponent`

- **Qué:** las 17 rutas de [app.routes.ts](src/app/app.routes.ts) pasaron de `component: X` (importado arriba del archivo) a `loadComponent: () => import(...)`.
- **Por qué:** con imports estáticos, el chunk `main` incluía el panel, el lector, el gestor de capítulos y los formularios aunque el usuario solo visitara el catálogo. Ahora cada pantalla es un chunk que se baja al navegar a ella.
- **Cómo se midió:** `ng build --configuration production` sobre el mismo código, cambiando solo `app.routes.ts`. Los tamaños de bundle son una medición de compilación separada; no hay archivos de evidencia de bundle en `docs/lighthouse/`. En Lighthouse se puede revisar la auditoría _Reduce unused JavaScript_.

| Métrica (build de producción)         | Antes (rutas ansiosas) | Después (`loadComponent`)              | Cambio      |
| ------------------------------------- | ---------------------- | -------------------------------------- | ----------- |
| Chunk `main`                          | 530.58 kB              | 25.15 kB                               | −95 %       |
| Bundle inicial total (sin comprimir)  | 533.63 kB              | 454.29 kB                              | **−14.9 %** |
| Bundle inicial (transferencia estim.) | 135.75 kB              | 130.26 kB                              | −4.0 %      |
| Chunks diferidos                      | 0                      | 27 (p. ej. `chapter-manager` 17.44 kB) | —           |

El ahorro transferido es moderado porque el grueso del bundle inicial es Angular, el router, `socket.io-client` y los servicios compartidos, que la app necesita desde el arranque (sesión, tiempo real, notificaciones).

### Optimización 2 · `NgOptimizedImage` y prioridad de imágenes

- **Qué:** en [comic-card](src/app/shared/components/comic-card/comic-card.html) las portadas con URL usan `NgOptimizedImage` (`ngSrc` + `fill`), y las dos primeras portadas de la primera página del catálogo reciben `priority` (sin lazy y con `fetchpriority="high"`); el resto se carga en diferido. Las portadas guardadas como data URL (base64, que `NgOptimizedImage` no admite) usan `<img>` nativo con `width`/`height`, `loading` y `fetchpriority` equivalentes. En el detalle, la portada usa `fetchpriority="high"`; en el lector solo la primera página se carga de inmediato y el resto con `loading="lazy"`; en el gestor de capítulos las miniaturas de vista previa usan `loading="lazy"` y `decoding="async"`.
- **Por qué:** antes todas las portadas tenían `loading="lazy"`, incluida la que es el elemento LCP, lo que retrasa la primera pintura útil. En los reportes actuales CLS es 0 en catálogo y tags; en el lector es 0,064 antes y 0,068 después, no cero.
- **Cómo medir:** Lighthouse navegación en `/catalogo` → **LCP** y la auditoría _Largest Contentful Paint element_ (debe señalar la primera portada, sin la advertencia _"LCP image was lazily loaded"_); **CLS** en el mismo reporte.

### Optimización 3 · `debounceTime` en la búsqueda y `OnPush` en todos los componentes

- **Qué:** el catálogo ([home.ts](src/app/pages/comics/home/home.ts)) filtra con el texto de búsqueda tras **300 ms** sin escribir (si el texto queda vacío, se aplica al instante). El servicio `SearchServices` no cambió de comportamiento: `apply()` solo recibe un parámetro opcional con el texto ya filtrado por el debounce. Además, los 18 componentes que faltaban ahora usan `ChangeDetectionStrategy.OnPush` (32 de 32).
- **Por qué:** sin debounce, cada tecla filtraba toda la lista, reiniciaba la paginación y re-pintaba la rejilla de tarjetas. La app es zoneless y todo su estado está en signals, así que `OnPush` no rompe la reactividad: Angular solo revisa un componente cuando cambia un signal que lee, una entrada o un evento propio.
- **Cómo medir:** Lighthouse **timespan** escribiendo un tag con el criterio "Género" → **INP**; complementar con DevTools → Performance y contar las _long tasks_. Esta interacción no está medida en los JSON actuales: son informes de navegación y no contienen INP.

### Optimización 4 · Compresión gzip/brotli en el servidor SSR

- **Qué:** [src/server.ts](src/server.ts) usa el middleware `compression`, que comprime con brotli o gzip (según el encabezado `Accept-Encoding` del navegador) el JS, el CSS y el HTML renderizado.
- **Por qué:** el servidor Express del SSR servía todo sin comprimir. Render comprime en su proxy, pero cualquier otro entorno (local, otro hosting) no, y Lighthouse lo marcaba en el reporte local (_Ninguna compresión aplicada_, 620 kB desperdiciados en `/catalogo`). En móvil, con red lenta simulada, cada kB transferido retrasa el FCP y el LCP. Con la compresión en la aplicación, el resultado ya no depende del hosting.
- **Cómo se midió:** build de producción servido con `npm run serve:ssr:DonDoDontonbori`. Se descargaron con `curl` los archivos que referencia el HTML de `/catalogo`, sin `Accept-Encoding` y con `Accept-Encoding: gzip`.

| Recurso (build de producción)            | Antes (sin compresión) | Después (gzip) | Cambio    |
| ---------------------------------------- | ---------------------: | -------------: | --------- |
| JS y CSS iniciales de `/catalogo` (18)   |               107.5 kB |        35.2 kB | **−67 %** |
| Chunk `main`                             |                25.1 kB |         7.6 kB | −70 %     |
| HTML renderizado de `/catalogo` (brotli) |                15.0 kB |         4.4 kB | −70 %     |

El efecto conjunto con las optimizaciones 5 y 6 está en la [comparación controlada final](#comparación-controlada-final-05122026-mismo-entorno-tres-corridas).

### Optimización 5 · Portadas fuera del JSON (`GET /comics/:id/portada`)

- **Qué:** el modelo `Comic` del backend ([backend/src/models/comic.ts](backend/src/models/comic.ts)) ya no serializa la portada base64: en su lugar devuelve `/comics/:id/portada?v=<updatedAt>`. La ruta nueva ([comicController.ts](backend/src/controllers/comicController.ts), `getComicCover`) decodifica la imagen y la sirve binaria con `Cache-Control: public, max-age=31536000, immutable` (el parámetro `v` cambia al editar el cómic) y `Cross-Origin-Resource-Policy: cross-origin` para que el frontend pueda mostrarla desde otro dominio. En el cliente, `resolveCover` ([comic.mapper.ts](src/app/shared/api/comic.mapper.ts)) completa esa ruta con `AUTH_URL`, y la tarjeta usa `NgOptimizedImage` con `priority` para las primeras portadas.
- **Seguridad:** solo se sirven data URL de imagen rasterizada (JPEG, PNG, WebP, GIF, AVIF); SVG, HTML u otros tipos responden 404. Las portadas que ya son URL no se redirigen (evita una redirección abierta). Al editar sin cambiar la portada, el formulario reenvía la URL y el backend la ignora para no sustituir la imagen por un enlace a sí misma.
- **Por qué:** es la causa principal de la caída de rendimiento entre la primera y la segunda versión (ver arriba). Ahora `/comics` pesa unos kB, el HTML del SSR ya no incrusta imágenes y cada portada se descarga una sola vez, en diferido salvo las primeras, y queda en caché.
- **Cómo se midió:** tamaños de `/comics` y del HTML de `/catalogo` con los mismos datos antes y después, y Lighthouse (tres corridas). Pruebas: `test/integracion/comics/portada.test.ts` (POR-01 a POR-09) y `test/unitarias/lector/comic-mapper.test.ts` (POR-10).

### Optimización 6 · Imágenes estáticas, `preconnect`, SEO y orden de encabezados

- **Imágenes:** las portadas semilla de `public/comics/` medían 1200 px de ancho (283 kB y 239 kB) para mostrarse a ~330 px; se redujeron a 600 px, el mismo criterio que `compressImage` del formulario (115 kB y 105 kB). El favicon era el logo de 1024 px (533 kB) y se descargaba en cada visita; ahora es `recursos/favicon.png` de 192 px (35 kB). Se agregó `recursos/portada-default.jpg`, que `DEFAULT_COVER` ya usaba pero no existía (solo había `.png`), por lo que la portada de respaldo daba 404.
- **`preconnect`:** el componente raíz agrega `<link rel="preconnect">` al dominio de la API ([preconnect.ts](src/app/shared/utils/preconnect.ts)); con SSR sale en el HTML y el navegador abre la conexión mientras descarga el JavaScript. Son dos enlaces porque las peticiones con CORS y las imágenes no comparten conexión.
- **SEO y accesibilidad:** `meta description` en `index.html`, `public/robots.txt` (antes `/robots.txt` devolvía el HTML de la app) y el título de la tarjeta de cómic pasó de `h3` a `h2` (las páginas tienen `h1`; Lighthouse marcaba _heading-order_). SEO pasó de 83 a 100 y Accesibilidad del catálogo de 98 a 100.
- **Cómo se midió:** Lighthouse, auditorías _Improve image delivery_, _LCP breakdown_, _meta-description_, _robots-txt_ y _heading-order_.

### Optimización 7 · Dependencias sin uso y auditoría de seguridad

- **Qué:** se quitaron `bootstrap`, `bootstrap-icons`, `passport`, `passport-google-oauth20`, `@types/passport` y `@types/passport-google-oauth20`. Ninguna se importaba: la interfaz usa estilos propios en SCSS e íconos SVG en línea, y el inicio de sesión con Google usa `google-auth-library`. Además, `overrides` fuerza `ws@^8.23.1` y se actualizó `engine.io` a 6.6.13 (dependencias de Socket.IO) para cerrar dos avisos de seguridad de severidad alta (denegación de servicio por memoria).
- **Por qué:** dependencias que no se usan alargan la instalación en CI y en Render y amplían la superficie de vulnerabilidades. El bundle no cambia (no se importaban), así que la mejora se mide en la instalación y en `npm audit`.
- **Resultado:** 24 paquetes menos en el árbol de dependencias (2 700 → 2 676 líneas en `npm ls --all`) y ~16 MB menos en `node_modules`; `npm audit --omit=dev` pasó de **5 vulnerabilidades altas a 0**. Las que quedan en `npm audit` son de herramientas de desarrollo (no llegan al servidor ni al navegador); ver [Problemas conocidos](#problemas-conocidos).

### Auditoría de imágenes y subida de archivos

| Hallazgo                                                                                                         | Impacto                                                                                                         | Estado                                                                       |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Portadas subidas desde el panel se guardan como data URL base64 dentro del documento del cómic (hasta ~1 MB c/u) | El JSON de `/comics` crecía con cada portada; no había caché HTTP por imagen y `loading="lazy"` no ahorraba red | Corregido en la respuesta (optimización 5); guardarlas en S3 queda pendiente |
| Primera portada del catálogo con `loading="lazy"`                                                                | LCP más tardío                                                                                                  | Corregido (`priority`)                                                       |
| Portada del detalle sin prioridad                                                                                | LCP más tardío en `/comics/:id`                                                                                 | Corregido (`fetchpriority="high"`)                                           |
| Lector descargaba todas las páginas de un capítulo a la vez                                                      | Mucha red y memoria en capítulos largos                                                                         | Corregido (`loading="lazy"` desde la 2.ª)                                    |
| Vista previa de hasta 80 imágenes pintadas de golpe al elegir archivos                                           | Bloqueo del hilo principal en el gestor de capítulos                                                            | Mitigado (`lazy` + `decoding="async"`)                                       |
| Sin total de peso al elegir imágenes; progreso de subida no anunciado a lectores de pantalla                     | UX y accesibilidad                                                                                              | Corregido (resumen "N imágenes · X MB" y `aria-live`)                        |
| Validación de formato (JPEG/PNG/PDF), tamaño (8 MB / 50 MB), máximo 80 imágenes, barra de progreso y cancelación | —                                                                                                               | Ya existía; se conservó                                                      |
| `server.ts` sin compresión gzip/brotli                                                                           | JS y JSON más pesados en red                                                                                    | Corregido (optimización 4)                                                   |
| Portadas semilla de 1200 px (hasta 283 kB) mostradas a ~330 px y favicon de 1024 px (533 kB)                     | LCP del catálogo y bytes en cada visita                                                                         | Corregido (optimización 6)                                                   |
| `DEFAULT_COVER` apunta a `/recursos/portada-default.jpg`, que no existía                                         | Portada de respaldo rota (404)                                                                                  | Corregido (se agregó el `.jpg`)                                              |

## Problemas conocidos

| Problema                                                                                                     | Efecto                                                                                | Estado / qué haría falta                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Las portadas subidas desde el panel se siguen guardando en base64 dentro del documento de MongoDB            | Ya no viajan en el JSON (optimización 5), pero el documento sigue pesando hasta ~1 MB | Subirlas a S3 como los capítulos y guardar solo la URL                                                                                             |
| Rendimiento de Lighthouse por debajo de 80 en la primera medición                                            | Resuelto en local: catálogo 97 y detalle 100 (comparación controlada)                 | Falta repetir en Render después del despliegue y medir `/panel/tags` con sesión                                                                    |
| Los primeros reportes "antes" (Render) y "después" (local) no son del mismo entorno                          | Esa primera comparación no es controlada                                              | Se agregó una comparación controlada en local; falta la de Render ([pendientes](docs/lighthouse/README.md#mediciones-pendientes))                  |
| El HTML renderizado de `/catalogo` incluía la respuesta de `/comics` con las portadas en base64 (~0.9 MB)    | HTML muy pesado en la primera carga                                                   | Corregido (optimización 5): 10 kB con gzip                                                                                                         |
| Render (plan gratuito) se duerme tras 15 min sin uso                                                         | La primera carga y la primera prueba e2e pueden tardar cerca de un minuto             | Abrir el frontend y el backend antes de medir, probar o presentar                                                                                  |
| La API limita el inicio de sesión a 20 intentos cada 15 minutos por IP                                       | Encadenar muchas corridas e2e puede dar 429                                           | Esperar entre corridas. Antes, sin `trust proxy`, en Render todos los clientes compartían la IP del proxy y el límite; corregido con `TRUST_PROXY` |
| Al recargar con sesión, la app espera la respuesta de `/auth/me` antes de arrancar (`provideAppInitializer`) | Con la API dormida o lenta, las vistas del cliente (panel) tardan en aparecer         | Mejora futura: restaurar la sesión de forma optimista y validarla en segundo plano                                                                 |
| El SSR usa el backend XHR de `HttpClient`, que Angular marca como obsoleto                                   | Advertencia en la consola del servidor (no del navegador)                             | Mejora futura: `withFetch()`, comprobando antes que la barra de progreso de subida siga funcionando                                                |
| En local, el botón de Google muestra un 403 en consola                                                       | `http://localhost:4200` no está autorizado en el cliente de Google                    | Agregar el origen en Google Cloud Console si se necesita probar Google en local; en producción no aparece                                          |
| Si una corrida e2e se interrumpe, pueden quedar cómics con "E2E" en el título                                | Datos de prueba sobrantes en la base                                                  | Borrarlos a mano desde el panel                                                                                                                    |
| `npm audit` (incluyendo desarrollo) reporta avisos en herramientas como `cross-spawn`, `tar` o `node-forge`  | Solo afectan a la máquina que corre las herramientas, no a la app desplegada          | Actualizarlas con `npm audit fix` en un PR aparte, después de la entrega, y correr toda la batería de pruebas                                      |
| Las tablas del panel se muestran como tarjetas a ≤ 480 px                                                    | Se pierde la vista de columnas en celular (se conserva el encabezado de cada dato)    | Decisión de diseño para evitar el scroll horizontal                                                                                                |

## Alcance por materia

Este proyecto se comparte entre cuatro materias: Diseño de Software, Calidad de Software, Pruebas de Software y Desarrollo en el Cliente. Lo siguiente está en el repositorio por otras materias y **no aplica** a Desarrollo en el Cliente (acordado con el profesor):

| Elemento                                                                   | Materia                                                                                 |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `test/rendimiento/` (JMeter: carga, estrés y picos)                        | Pruebas / Calidad                                                                       |
| `test/milestones/` (estrategia, plan, casos, matriz, reflexiones)          | Pruebas de Software                                                                     |
| `test/integracion/` y `test/aceptacion/` con MongoDB en memoria            | Pruebas de Software                                                                     |
| SonarQube (`sonar-project.properties`, `npm run sonar`, `npm run calidad`) | Calidad de Software                                                                     |
| Diagramas `.puml` y carpeta `diseño/`                                      | Diseño de Software                                                                      |
| `api/db.json` y `npm run api` (json-server)                                | Etapa heredada; no se usa                                                               |
| Variables del backend en `.env.example` (Mongo, JWT, AWS, Google)          | Backend; el cliente solo usa `API_URL`, `AUTH_URL`, `REALTIME_URL` y `GOOGLE_CLIENT_ID` |

Para esta materia, la documentación del proyecto se mantiene en Google Drive (enlace en [documentacion.md](./documentacion.md)), con autorización del profesor en lugar de `documentacion.docx`/`.pdf`.

## Contribuir

1. Crea una rama de trabajo a partir de `main`, con un nombre descriptivo, por ejemplo `feat/nombre-cambio` o `fix/nombre-error`.
2. Instala dependencias con `npm ci` y configura `.env` localmente. No incluyas secretos ni datos personales en commits.
3. Mantén los cambios enfocados y añade o actualiza pruebas cuando modifiques un comportamiento.
4. Antes de abrir el pull request, ejecuta las verificaciones relevantes; para el conjunto completo usa `npm test`, y para lint usa `npm run lint`.
5. Abre un pull request hacia `main`, explica el cambio y enlaza las pruebas ejecutadas. Atiende los comentarios de revisión y espera los checks de GitHub Actions.
6. Usa mensajes de commit convencionales compatibles con el workflow de validación de commits.

## Historial de entregas académicas

Esta sección conserva el contexto y las justificaciones de entregas pasadas (útiles para otras materias que referencian este proyecto), sin repetir lo ya descrito arriba como estado actual.

**Origen del proyecto:** generado con Angular CLI 21.2.26; en su primera etapa solo tenía frontend (`ng serve`, sin backend propio).

**Entrega de integración con API (json-server → API real):** ver [Etapa anterior](#etapa-anterior-api-simulada-con-json-server) para el contrato y el plan de migración completos. Quedó fuera de alcance en ese momento: autenticación real (login y registro seguían simulados), usuarios del panel y favoritos (persistían solo en memoria) y la subida de archivos (la portada se capturaba como ruta en `public`).

**Entrega de archivos y tiempo real:** fuentes elegidas y justificación:

| Parte       | Fuente                                                                 | Justificación                                                                                           |
| ----------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Archivos    | API propia (Express + MongoDB) con almacenamiento en Amazon S3         | La API ya manejaba capítulos en imágenes y PDF; reutiliza el token y los permisos de la entrega de API. |
| Tiempo real | Socket.IO en el mismo servidor de la API (`REALTIME_URL`, puerto 3000) | Ya existía el canal de presencia; compartir servidor evita una segunda autenticación.                   |

No se usó BaaS ni servidor de prueba, porque el backend real ya exponía ambas cosas. En ese punto de la entrega, la portada se guardaba en MongoDB como imagen en base64, y las páginas/PDF de los capítulos vivían en S3 (en MongoDB solo quedaba su URL pública) — si esto cambió más adelante, revisar el estado actual en [Archivos y Amazon S3](#archivos-y-amazon-s3).

Flujo de trabajo de esa entrega: la rama `feat/socket` se integró a `main` por pull request revisado por otro integrante del equipo; el commit evaluado quedó etiquetado como `entrega-4`.

En esa etapa, el CORS del bucket de S3 solo incluía el origen de desarrollo; había que agregar el dominio del frontend al desplegar (recordatorio que se mantiene vigente, ver [Archivos y Amazon S3](#archivos-y-amazon-s3)).
