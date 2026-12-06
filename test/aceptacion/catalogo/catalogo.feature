# language: es
# Pruebas de aceptación del catálogo y la búsqueda (M2, KAN-86). Se ejecutan con playwright-bdd:
# `npm run test:playwright` genera las pruebas de este archivo (bddgen) y las corre con Playwright.
# Step definitions: pasos/catalogo.steps.ts · Page Object: ../paginas/catalogo-page.ts
# Datos: el entorno de pruebas carga 103 cómics (los 3 de test/compartido/datos/ y 100 copias
# "Perf N" para rendimiento) y muestra 4 por página (PAGE_SIZE).

Característica: Buscar en el catálogo
  Como lector
  Quiero buscar cómics por distintos criterios y recorrer las páginas del catálogo
  Para encontrar rápido lo que quiero leer

  Antecedentes:
    Dado que estoy en el catálogo

  Escenario: CAT-01 buscar por título
    Cuando busco "Initial" por "Cómic"
    Entonces el catálogo muestra solo el cómic "Initial D"

  Escenario: CAT-02 buscar un texto sin coincidencias
    Cuando busco "zzzz" por "Cómic"
    Entonces el catálogo dice "No hay cómics que coincidan con la búsqueda."

  Escenario: CAT-03 ir a la última página
    Cuando voy a la última página del catálogo
    Entonces el botón "Siguiente" de la paginación está deshabilitado
    Y el botón "Anterior" de la paginación está habilitado

  Escenario: CAT-04 buscar por editorial
    Cuando busco "Oni Press" por "Editorial"
    Entonces todos los cómics de la página son de la editorial "Oni Press"
