# Casos de caja negra: búsqueda y paginación del catálogo

**Requisito:** RF-03 (búsqueda y paginación del catálogo)
**Técnicas:** Partición de equivalencia (EP) y análisis de valores límite (BVA)
**Módulos:** `src/app/pages/comics/home/`, `search-services.ts`, `paginate.ts`

> Adapta las columnas a la plantilla común del equipo. Aquí se usa: ID, RF, técnica, entrada, resultado esperado, estado.

## Datos de prueba

Catálogo de 4 cómics (ver `test/unit/catalogo/helpers.ts`):

| id  | Título           | Persona        | Editorial | Géneros               |
| --- | ---------------- | -------------- | --------- | --------------------- |
| c1  | Ben 10: Dynamite | Ana Pérez      | Marvel    | Acción, Aventura      |
| c2  | Batman: Año Uno  | Frank Miller   | DC Comics | Acción, Crimen        |
| c3  | Spider-Man       | Stan Lee       | Marvel    | Superhéroes, Aventura |
| c4  | Maus             | Art Spiegelman | Pantheon  | Drama, Historia       |

## Búsqueda: particiones de equivalencia

Tres particiones por criterio: **P1** texto vacío, **P2** texto válido con resultados, **P3** texto válido sin resultados.

| ID    | RF    | Criterio  | Partición         | Entrada      | Resultado esperado                      | Estado    |
| ----- | ----- | --------- | ----------------- | ------------ | --------------------------------------- | --------- |
| CN-01 | RF-03 | Título    | P1 vacío          | `""`         | Muestra los 4 cómics                    | Pendiente |
| CN-02 | RF-03 | Título    | P2 con resultados | `"batman"`   | Muestra solo c2                         | Pendiente |
| CN-03 | RF-03 | Título    | P3 sin resultados | `"zzz"`      | Lista vacía / mensaje de sin resultados | Pendiente |
| CN-04 | RF-03 | Persona   | P1 vacío          | `""`         | Muestra los 4 cómics                    | Pendiente |
| CN-05 | RF-03 | Persona   | P2 con resultados | `"stan"`     | Muestra solo c3                         | Pendiente |
| CN-06 | RF-03 | Persona   | P3 sin resultados | `"zzz"`      | Lista vacía / mensaje de sin resultados | Pendiente |
| CN-07 | RF-03 | Editorial | P1 vacío          | `""`         | Muestra los 4 cómics                    | Pendiente |
| CN-08 | RF-03 | Editorial | P2 con resultados | `"marvel"`   | Muestra c1 y c3                         | Pendiente |
| CN-09 | RF-03 | Editorial | P3 sin resultados | `"xyz"`      | Lista vacía / mensaje de sin resultados | Pendiente |
| CN-10 | RF-03 | Género    | P1 vacío          | `""`         | Muestra los 4 cómics                    | Pendiente |
| CN-11 | RF-03 | Género    | P2 con resultados | `"aventura"` | Muestra c1 y c3                         | Pendiente |
| CN-12 | RF-03 | Género    | P3 sin resultados | `"western"`  | Lista vacía / mensaje de sin resultados | Pendiente |

### Variaciones de texto (misma partición, distinta forma)

| ID    | RF    | Criterio | Entrada                 | Resultado esperado                 | Estado    |
| ----- | ----- | -------- | ----------------------- | ---------------------------------- | --------- |
| CN-13 | RF-03 | Título   | `"BATMAN"` (mayúsculas) | Muestra c2                         | Pendiente |
| CN-14 | RF-03 | Título   | `"ano"` (sin acento)    | Muestra c2 ("Año")                 | Pendiente |
| CN-15 | RF-03 | Persona  | `"perez"` (sin acento)  | Muestra c1 ("Pérez")               | Pendiente |
| CN-16 | RF-03 | Título   | `"   "` (solo espacios) | Se trata como vacío: muestra los 4 | Pendiente |

## Paginación: valores límite

`PAGE_SIZE = 4`. Catálogo de **10** cómics, es decir 3 páginas (4 + 4 + 2).

| ID    | RF    | Técnica                 | Entrada (página) | Resultado esperado                                                  | Estado    |
| ----- | ----- | ----------------------- | ---------------- | ------------------------------------------------------------------- | --------- |
| CN-17 | RF-03 | BVA: mínimo válido      | 1 (primera)      | 4 cómics, página 1 de 3                                             | Pendiente |
| CN-18 | RF-03 | BVA: máximo válido      | 3 (última)       | 2 cómics, página 3 de 3                                             | Pendiente |
| CN-19 | RF-03 | BVA: bajo el mínimo     | 0                | Se ajusta a la página 1                                             | Pendiente |
| CN-20 | RF-03 | BVA: bajo el mínimo     | -1               | Se ajusta a la página 1                                             | Pendiente |
| CN-21 | RF-03 | BVA: sobre el máximo    | 4                | Se ajusta a la página 3                                             | Pendiente |
| CN-22 | RF-03 | BVA: muy fuera de rango | 999              | Se ajusta a la página 3                                             | Pendiente |
| CN-23 | RF-03 | BVA: catálogo vacío     | 1 con 0 cómics   | 0 cómics, página 1 de 1                                             | Pendiente |
| CN-24 | RF-03 | BVA: múltiplo exacto    | 2 con 8 cómics   | 4 cómics, página 2 de 2, sin página vacía extra                     | Pendiente |
| CN-25 | RF-03 | BVA: un elemento de más | 2 con 5 cómics   | 1 cómic, página 2 de 2                                              | Pendiente |
| CN-26 | RF-03 | Entrada no numérica     | `NaN`            | Se ajusta a la página 1 (**hoy devuelve página NaN y lista vacía**) | Pendiente |

## Matriz de trazabilidad

| Requisito                                              | Casos         |
| ------------------------------------------------------ | ------------- |
| RF-03 Búsqueda por título, persona, editorial y género | CN-01 a CN-16 |
| RF-03 Paginación del catálogo                          | CN-17 a CN-26 |
