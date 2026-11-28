# language: es
# Especificación de las pruebas de aceptación del panel de cómics (M4).
# La implementa test/aceptacion/panel/panel-comics.test.ts con Playwright: cada Escenario es un
# test() con el mismo nombre y cada paso es una línea marcada con su comentario Dado/Cuando/Entonces.
# Page Objects: test/aceptacion/paginas/comic-form-page.ts y panel-comics-page.ts.

Característica: Administrar cómics desde el panel
  Como administrador
  Quiero crear, editar y eliminar cómics desde el panel
  Para que el catálogo solo muestre contenido válido

  Antecedentes:
    Dado que inicié sesión como "admin@dondo.test"

  Escenario: PAN-01 crear un cómic con datos válidos
    Cuando abro "Nuevo cómic"
    Y lleno el formulario con un título nuevo, sinopsis, editorial, escritor, dibujante y el tag "Acción"
    Y guardo
    Entonces veo el aviso "Cómic creado correctamente."
    Y el cómic aparece en "Mis cómics" con el estado "En publicación"

  Escenario: EST-01 editar el estado de un cómic
    Dado que existe un cómic creado para esta prueba con el estado "En publicación"
    Cuando lo busco en "Mis cómics" y lo edito
    Y cambio el estado a "En pausa" y guardo
    Entonces veo el aviso "Cómic actualizado correctamente."
    Y el cómic aparece en "Mis cómics" con el estado "En pausa"

  Escenario: RET-01 eliminar un cómic pidiendo confirmación
    Dado que existe un cómic creado para esta prueba
    Cuando lo busco en "Mis cómics" y pulso "Eliminar"
    Entonces se pide confirmación con el título del cómic
    Cuando respondo "No"
    Entonces el cómic sigue en la lista
    Cuando pulso "Eliminar" otra vez y respondo "Sí"
    Entonces veo el aviso de que se eliminó
    Y el cómic ya no aparece en "Mis cómics"
