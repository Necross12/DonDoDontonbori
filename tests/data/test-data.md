# Datos de prueba: favoritos, guards y 404

Datos usados por los casos de `docs/milestones/M3/test-cases-favoritos-guards-404.md` (KAN-81).
Son datos sintéticos, sin información personal real.

## Usuarios

Salen del script `backend/src/scripts/seed.ts` (`npm run seed`). Las contraseñas son las de esos usuarios de prueba y no se usan en ningún otro lugar.

| Rol         | Correo                  | Contraseña de prueba |
| ----------- | ----------------------- | -------------------- |
| `admin`     | `admin@dondo.test`      | ver `seed.ts`        |
| `publisher` | `publicador@dondo.test` | ver `seed.ts`        |
| `reader`    | `lector@dondo.test`     | ver `seed.ts`        |
| `visitor`   | (sin sesión)            | no aplica            |

## Cómics del catálogo de ejemplo

Carpetas de `public/comics`: `absolute-batman`, `ben-10-dynamite`, `initial-d`.

Para los casos de paginación (TC-008 a TC-013) hacen falta hasta 9 cómics. Los 6 restantes se crean con el panel o con el seed y se nombran `comic-prueba-04` a `comic-prueba-09`.

## Archivos CSV

| Archivo                    | Se usa en                                              | Contenido                                         |
| -------------------------- | ------------------------------------------------------ | ------------------------------------------------- |
| `guards-roles.csv`         | TC-020 a TC-031, TC-042, KAN-82 (datos parametrizados) | Rol, ruta y resultado esperado de los guards      |
| `favorites-pagination.csv` | TC-008 a TC-013, KAN-82                                | Número de favoritos, páginas y tarjetas esperadas |
| `favorites-search.csv`     | TC-015 a TC-017                                        | Criterio, texto y resultado esperado              |
| `not-found-routes.csv`     | TC-036, TC-038, TC-039, TC-040                         | URL, rol y pantalla esperada                      |
