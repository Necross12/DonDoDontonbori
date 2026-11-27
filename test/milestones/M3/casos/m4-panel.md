# Casos de caja negra — M4 · Panel de cómics y tags

Responsable: Diego Gómez · Ticket: KAN-68 (subtarea KAN-79, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado. Incluye el **diagrama de transición de estados del cómic** (ongoing, paused, completed) para EST-01 a EST-03.

## Casos planeados

- [ ] **PAN-01** (EP, Alta; RF-10): Publicador crea un cómic válido → 201, estado "ongoing" y él como dueño
- [ ] **PAN-02** (DT, Alta; RF-10, RNF-06): Publicador edita el cómic de otro publicador → 403
- [ ] **PAN-03** (EP, Media; RF-14): Admin crea un tag con un nombre que ya existe → rechazo con mensaje claro
- [ ] **PAN-04** (BVA, Alta; RF-10): Título de 2, 3, 80 y 81 caracteres → 400, 201, 201, 400
- [ ] **PAN-05** (BVA, Media; RF-10): Descripción de 19, 20, 500 y 501 caracteres → 400, 201, 201, 400
- [ ] **PAN-06** (BVA, Media; RF-10): 0, 1, 10 y 11 géneros → 400, 201, 201, 400
- [ ] **PAN-07** (EP, Media; RF-10): Título con solo espacios → el formulario marca el error `blank` y no envía
- [ ] **PAN-08** (ST, Baja; RF-10): Salir del formulario con cambios sin guardar → pide confirmación; sin cambios no pregunta
- [ ] **PAN-09** (BVA, Media; RF-10, RF-11): Portada de 0.7 MB, 1 MB y 5 MB → el límite debe ser el mismo en el formulario y en la API, con mensaje claro (hoy: formulario 5 MB, API 1 MB por cuerpo JSON)
- [ ] **PAN-10** (EP, Media; RF-10): Publicador crea un cómic sin portada → 400 y no se guarda
- [ ] **PAN-11** (DT, Alta; RF-10, RNF-06): Lector intenta crear un cómic (`POST /comics`) → 403 y no se guarda
- [ ] **EST-01** (ST, Media; RF-12): Transiciones válidas del estado según RN-06 (ongoing → paused → ongoing → completed) → 200 y el catálogo muestra el estado nuevo
- [ ] **EST-02** (ST, Media; RF-12): Transición no permitida por RN-06 o estado fuera del catálogo (`deleted`) → 400 y el estado no cambia
- [ ] **EST-03** (ST, Baja; RF-12): El estado se mantiene al recargar la página y al reiniciar la API
- [ ] **UP-01** (EP, Alta; RF-11): Imagen PNG de 1 MB → vista previa, progreso hasta 100 % y mensaje de éxito
- [ ] **UP-02** (EP, Alta; RF-11): Archivo `.txt` o `.exe` en modo imágenes → mensaje de tipo no permitido y no se envía
- [ ] **UP-03** (BVA, Alta; RF-11): Imagen de 8 MiB → se acepta; de 8 MiB + 1 byte → 413 "Cada imagen debe pesar máximo 8 MB."
- [ ] **UP-04** (ST, Media; RF-11): Cancelar la subida al 40 % → se detiene y se informa
- [ ] **UP-05** (DT, Alta; RF-11, RNF-06): Lector o publicador no dueño intenta eliminar un capítulo → 403 y mensaje claro
- [ ] **UP-06** (BVA, Media; RF-11): 80 imágenes en un capítulo → se acepta; 81 → rechazo
- [ ] **UP-07** (BVA, Media; RF-11): PDF de 50 MiB → se acepta; de 50 MiB + 1 byte → 413 "El PDF debe pesar máximo 50 MB."
- [ ] **UP-08** (EP, Baja; RF-11): PDF enviado al endpoint de imágenes → 400 "Solo se permiten imágenes JPEG, JPG o PNG."
- [ ] **UP-09** (BVA, Media; RF-11): Dos PDF en un mismo capítulo → 400 y el cómic sigue sin capítulos
- [ ] **UP-10** (EP, Media; RF-11): Subir un capítulo a un cómic que no existe → 404 "Cómic no encontrado."
- [ ] **RET-01** (DT, Alta; RF-13): Admin elimina un cómic con confirmación → desaparece del catálogo, también en otra ventana abierta
- [ ] **RET-02** (DT, Alta; RF-13, RNF-06): Publicador, aunque sea el dueño, intenta eliminar un cómic → 403
- [ ] **RET-03** (EP, Media; RF-13): Retiro lógico: el contenido retirado ya no se muestra, pero se guardan la fecha y el admin que lo retiró
- [ ] **TAG-01** (EP, Media; RF-14): Admin crea, renombra y elimina (con confirmación) un tag → 201, 200, 200
- [ ] **TAG-02** (BVA, Media; RF-14): Nombre de tag de 0, 1, 40 y 41 caracteres → 400, 201, 201, 400
- [ ] **TAG-03** (DT, Media; RF-14, RNF-06): Publicador o lector intenta crear un tag → 403

## Casos detallados

<!-- Pega aquí la plantilla por cada caso. -->
