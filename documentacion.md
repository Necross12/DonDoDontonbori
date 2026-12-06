# Documentación

El documento del proyecto se trabaja en Google Docs (acordado con el profesor en lugar de `documentacion.docx` o `.pdf`), para facilitar las actualizaciones y evitar conflictos en el repositorio.

Liga de la documentación: https://docs.google.com/document/d/10p145iQ0mnN6RWqQqyKrQB48n9i2jPWnYvoGMpjhG-s/edit?usp=sharing

Las capturas finales que se pegan en el documento se guardan en [docs/evidencias/](docs/evidencias/README.md), con la lista de qué captura pide cada entrega. Los reportes de Lighthouse (JSON, HTML y capturas) están en [docs/lighthouse/](docs/lighthouse/README.md).

## Entrega 5 — Pruebas, optimización y accesibilidad

El detalle está en el [README](README.md): cómo correr cada tipo de prueba, e2e contra la API real, optimizaciones con su medición antes y después, Lighthouse y problemas conocidos. Resumen de lo que debe tener el documento:

| Sección del documento                 | Fuente en el repositorio                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| Pruebas unitarias y cobertura         | `npm run test:unit`, `npm run test:jest` (captura en `docs/evidencias/entrega-5/`) |
| e2e contra la API real (reporte HTML) | `npm run e2e`, `npm run e2e:report`                                                |
| PR con el workflow de CI en verde     | `.github/workflows/ci.yml`                                                         |
| Lighthouse antes y después            | `docs/lighthouse/capturas/` y README › Comparación controlada final                |
| Tamaño del bundle antes y después     | README › Optimización 1                                                            |
| Aplicación en ancho de celular        | `docs/evidencias/entrega-5/07-…`                                                   |

## Entrega 4 — Subida de archivos y tiempo real

### 1. Arquitectura

El cliente mantiene **una sola conexión Socket.IO**, administrada por el servicio `Realtime`. Los demás servicios
(`Room`, `ComicStore`) y los componentes se suscriben a eventos por nombre; ninguno abre su propio socket.

```mermaid
sequenceDiagram
  participant U as Usuario
  participant S as Session
  participant R as Realtime (servicio unico)
  participant B as Backend Socket.IO
  participant V as ComicStore / Room / vistas
  U->>S: inicia sesion (token)
  S-->>R: isLoggedIn = true
  R->>B: connect (auth.token)
  B-->>R: connect (JWT valido)
  R-->>V: status = connected
  B-->>R: comic:created / updated / deleted
  R-->>V: on(evento) actualiza la lista
  Note over R,B: se cae el servidor
  R-->>V: status = reconnecting
  B-->>R: connect de nuevo
  R-->>V: reconnected$ y refresh de datos
  U->>S: cierra sesion
  S-->>R: isLoggedIn = false
  R->>B: disconnect
```

### 2. Decisiones de diseño

| Decisión                                           | Motivo                                                                          |
| -------------------------------------------------- | ------------------------------------------------------------------------------- |
| Conexión única ligada a la sesión con un `effect`  | Se abre al iniciar sesión y se cierra al salir, sin que cada vista la gestione. |
| Un solo `Subject` de eventos entrantes (`onAny`)   | Un único listener en el socket: no hay eventos duplicados al navegar.           |
| Token como función en `auth`                       | En cada reconexión se envía el token vigente.                                   |
| `reconnected$` y `refresh()` silencioso            | Al volver la conexión se pide la lista de nuevo sin mostrar un spinner.         |
| `upsert` por id en `ComicStore`                    | El evento de nuestra propia acción no duplica el cómic.                         |
| `ensureConnected()` en subir, reordenar y eliminar | Sin conexión se avisa en vez de fallar en silencio.                             |
| Permisos en cliente y servidor                     | El cliente oculta acciones (`Permissions`); el backend las exige con 403.       |

### 3. Archivos modificados o nuevos

| Capa                  | Archivos                                                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Tiempo real (cliente) | `shared/services/realtime/realtime.ts`, `shared/components/connection-status/*`, `shared/services/room.ts`, `shared/services/comic-store.ts` |
| Archivos (cliente)    | `shared/services/files/file-service.ts`, `shared/services/permissions.ts`, `pages/admin/chapter-manager/*`, `pages/admin/comic-list/*`       |
| Modelos               | `shared/models/chapter.ts`, `shared/models/comic.ts`, `shared/api/comic.dto.ts`, `shared/api/comic.mapper.ts`                                |
| Backend               | `core/socketAuth.ts`, `core/soket.ts`, `controllers/comicController.ts`, `controllers/chapterController.ts`, `models/comic.ts`               |
| Entorno               | `scripts/set-env.mjs`, `.env.example`                                                                                                        |

### 4. Capturas de pantalla

| #   | Captura                                                                       | Qué demuestra                                                           |
| --- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 1   | ![Subida en progreso](docs/capturas/01-subida-progreso.png)                   | Barra y porcentaje de progreso, y botón Cancelar.                       |
| 2   | ![Error de validación](docs/capturas/02-error-validacion.png)                 | Mensaje claro al arrastrar un archivo inválido (por ejemplo un `.txt`). |
| 3   | ![Tiempo real en dos ventanas](docs/capturas/03-tiempo-real-dos-ventanas.png) | Un cómic creado en una ventana aparece solo en la otra, sin recargar.   |
| 4   | ![Indicador de conexión](docs/capturas/04-indicador-reconectando.png)         | Estado Reconectando o Desconectado tras detener el backend.             |

Cómo reproducirlas:

1. Subida: en el gestor de capítulos, sube un PDF o varias imágenes grandes y captura antes de que termine.
2. Validación: arrastra un `.txt` a la zona de subida en modo imágenes.
3. Dos ventanas: abre dos navegadores con sesión, crea un cómic en uno y captura ambos lado a lado.
4. Indicador: detén el backend con Ctrl+C y captura el header en ámbar o rojo.

### 5. Pruebas manuales realizadas

| Prueba                                         | Resultado esperado                                                               |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| Conectar sin token                             | `Necesitas iniciar sesión.`                                                      |
| Conectar con token válido                      | Conectado; llegan los eventos de cómics.                                         |
| Detener y levantar el backend                  | Reconectando, luego Conectado, y la lista se resincroniza.                       |
| Crear, editar y borrar un cómic en una ventana | La otra ventana se actualiza sola.                                               |
| Subir un archivo inválido o demasiado grande   | Mensaje de error y no se envía.                                                  |
| Publicador sin ser dueño                       | No ve el cómic en "Mis cómics"; el servidor responde 403 si intenta modificarlo. |
