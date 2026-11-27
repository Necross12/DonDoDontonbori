# Casos de caja negra — M3 · Detalle y lector

Responsable: Carlos Olmedo · Ticket: KAN-67 (subtarea KAN-77, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado.

## Casos planeados

- [ ] **DET-01** (EP, Alta; RF-04): Detalle de un cómic existente → portada, nombre, sinopsis, editorial, escritor, dibujante, géneros, estado y capítulos
- [ ] **DET-02** (EP, Alta; RF-04): Cómic inexistente (`/comics/no-existe`) → página 404
- [ ] **DET-03** (EP, Alta; RF-04): Capítulos guardados como 3, 1, 2 → se muestran 1, 2, 3
- [ ] **DET-04** (BVA, Media; RF-04): Cómic con 0 capítulos → estado vacío, sin error
- [ ] **DET-05** (EP, Alta; RF-04): `GET /comics/:id` con id inexistente → 404; la UI muestra "No encontramos el recurso solicitado."
- [ ] **DET-06** (EP, Media; RF-04): Mapper: DTO completo → modelo de dominio correcto; capítulo sin `fileName` ni `size` → se muestra "—"
- [ ] **LEC-01** (BVA, Alta; RF-05): Último capítulo (Initial D, cap. 18) → no hay botón "siguiente"
- [ ] **LEC-02** (BVA, Media; RF-05): Primer capítulo → no hay botón "anterior"
- [ ] **LEC-03** (EP, Media; RF-05): Capítulo inexistente (Initial D, cap. 19) → mensaje de no encontrado
- [ ] **LEC-04** (Error, Media; RF-05): Una página no carga → "Reintentar cargar imagen" en esa página y las demás se siguen viendo
- [ ] **LEC-05** (EP, Media; RF-05, RNF-01): Al abrir el capítulo solo se piden las primeras páginas; las demás se cargan al desplazarse
- [ ] **LEC-06** (EP, Alta; RF-05): Abrir un capítulo en PDF → el visor muestra el documento
- [ ] **PRG-01** (ST, Media; RF-06): Con sesión, abrir un capítulo → queda leído una sola vez (abrirlo otra vez no duplica el registro)
- [ ] **PRG-02** (EP, Media; RF-06): Sin sesión, abrir un capítulo → no se crea ningún registro
- [ ] **PRG-03** (ST, Baja; RF-06): Sin conexión al abrir un capítulo → el progreso queda pendiente y se envía al reconectar

## Casos detallados

<!-- Pega aquí la plantilla por cada caso. -->
