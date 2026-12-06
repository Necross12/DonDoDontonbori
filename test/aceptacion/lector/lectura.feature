# language: es
# Pruebas de aceptación del detalle y del lector (M3, KAN-88). Se ejecutan con playwright-bdd:
# `npm run test:playwright` genera las pruebas de este archivo (bddgen) y las corre con Playwright.
# Step definitions: pasos/lectura.steps.ts · Page Objects: ../paginas/detail-page.ts y reader-page.ts
# Datos: test/compartido/datos/ (Initial D tiene los capítulos 1 a 18). No hace falta sesión.

Característica: Leer un cómic desde su detalle
  Como lector
  Quiero abrir un cómic, leer uno de sus capítulos y pasar al siguiente
  Para seguir la historia sin perderme

  Escenario: DET-01 ver el detalle de un cómic
    Cuando abro el detalle del cómic "initial-d"
    Entonces veo el título "Initial D" con su portada y su sinopsis
    Y la ficha dice "Kōdansha" en "Editorial" y "En publicación" en "Estado"
    Y veo 18 capítulos, del "Capítulo 01" al "Capítulo 18"

  Escenario: LEC-06 leer el primer capítulo desde el detalle
    Dado que estoy en el detalle del cómic "initial-d"
    Cuando elijo el "Capítulo 01"
    Entonces el lector muestra el "Capítulo 01"
    Y el visor carga el PDF "/comics/initial-d/chapters/Initial_D_1.pdf"
    Y no aparece el enlace "Anterior"
    Y aparece el enlace "Siguiente"

  Escenario: LEC-01 pasar al siguiente hasta el último capítulo
    Dado que estoy leyendo el capítulo 17 del cómic "initial-d"
    Cuando paso al capítulo siguiente
    Entonces el lector muestra el "Capítulo 18"
    Y el visor carga el PDF "/comics/initial-d/chapters/Initial_D_18.pdf"
    Y no aparece el enlace "Siguiente"
    Y aparece el enlace "Anterior"

  Escenario: LEC-03 abrir un capítulo que no existe y volver al cómic
    Dado que estoy leyendo el capítulo 19 del cómic "initial-d"
    Entonces veo el mensaje "Capítulo no encontrado."
    Cuando vuelvo al cómic
    Entonces veo el título "Initial D" con su portada y su sinopsis

  # Un recurso inexistente dentro de una ruta válida también debe mostrar la página 404.
  Escenario: DET-02 un cómic que no existe muestra la página 404
    Cuando abro el detalle del cómic "no-existe"
    Entonces veo la página 404

  Escenario: DET-03 marcar un capítulo como leído desde el detalle sin abrirlo
    Cuando abro el detalle del cómic "initial-d"
    Entonces el capítulo 1 aparece como "No leído"
    Cuando presiono el ojo del capítulo 1
    Entonces el capítulo 1 aparece como "Leído"
    Y sigo en el detalle del cómic "initial-d"
    Cuando presiono el ojo del capítulo 1
    Entonces el capítulo 1 aparece como "No leído"
