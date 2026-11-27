# Casos de caja negra — M2 · Catálogo y búsqueda

Responsable: Gonzalo Celis · Ticket: KAN-66 (subtarea KAN-75, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado.

## Casos planeados

- [ ] **CAT-01** (EP, Alta; RF-03): Búsqueda por título "Initial" → la lista muestra Initial D
- [ ] **CAT-02** (EP, Alta; RF-03): Búsqueda "zzzz" → "No se encontraron cómics"
- [ ] **CAT-03** (BVA, Media; RF-03): Ir a la última página → muestra los cómics restantes y no hay botón "siguiente"
- [ ] **CAT-04** (EP, Alta; RF-03): Búsqueda por persona (escritor o dibujante), por editorial y por género → solo los cómics que cumplen ese criterio
- [ ] **CAT-05** (EP, Media; RF-03): Texto vacío o solo espacios → se muestra el catálogo completo
- [ ] **CAT-06** (BVA, Baja; RF-03): Texto de 1 carácter → filtra sin error
- [ ] **CAT-07** (BVA, Media; RF-03): `paginate` con página 0 y con total + 1 → se ajusta a la 1 y a la última
- [ ] **CAT-08** (BVA, Media; RF-03): 0, 4 y 5 cómics con `PAGE_SIZE = 4` → 1, 1 y 2 páginas
- [ ] **CAT-09** (Error, Media; RF-03): API apagada → "No se pudo conectar con el servidor. Revisa que la API esté encendida."
- [ ] **CAT-10** (EP, Alta; RF-03): `GET /comics` → 200 con la lista de cómics

## Casos detallados

<!-- Pega aquí la plantilla por cada caso. -->
