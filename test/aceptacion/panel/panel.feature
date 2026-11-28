# language: es
# Pruebas de aceptación del panel de cómics (M4, KAN-90). Se ejecutan con playwright-bdd:
# `npm run test:playwright` genera las pruebas de este archivo (bddgen) y las corre con Playwright.
# Step definitions: pasos/panel.steps.ts · Page Objects: ../paginas/comic-form-page.ts y comic-list-page.ts
# Los títulos llevan la hora al final para que un reintento en CI no choque con el intento anterior.

Característica: Administrar cómics desde el panel
  Como publicador
  Quiero crear, editar y eliminar mis cómics desde el panel
  Para que el catálogo solo muestre contenido válido

  Escenario: PAN-01 crear un cómic con datos válidos
    Dado que inicié sesión como "publicador@dondo.test"
    Cuando abro el formulario de cómic nuevo
    Y lo lleno con el título "Cómic E2E" y el tag "Acción"
    Y guardo el cómic
    Entonces veo el aviso "Cómic creado correctamente."
    Y el cómic aparece en "Mis cómics" con el estado "En publicación"

  Escenario: PAN-07 el formulario no se envía con datos inválidos
    Dado que inicié sesión como "publicador@dondo.test"
    Cuando abro el formulario de cómic nuevo
    Y escribo "   " como título y "Muy corta" como sinopsis
    Y guardo el cómic
    Entonces veo el aviso "Revisa los campos marcados."
    Y el campo "Título" muestra el error "No puede quedar en blanco."
    Y el campo "Sinopsis" muestra el error "Escribe al menos 20 caracteres."
    Y sigo en el formulario de cómic nuevo

  Escenario: EST-01 cambiar el estado de un cómic
    Dado que inicié sesión como "publicador@dondo.test"
    Y tengo el cómic "Cómic E2E para editar" en estado "En publicación"
    Cuando lo edito desde "Mis cómics" y cambio el estado a "En pausa"
    Y guardo el cómic
    Entonces veo el aviso "Cómic actualizado correctamente."
    Y el cómic aparece en "Mis cómics" con el estado "En pausa"

  Escenario: RET-01 eliminar un cómic pidiendo confirmación
    # Solo un admin puede eliminar (RET-02)
    Dado que inicié sesión como "admin@dondo.test"
    Y tengo el cómic "Cómic E2E para eliminar" en estado "En publicación"
    Cuando pulso "Eliminar" en el cómic desde "Mis cómics"
    Entonces se pide confirmación con el título del cómic
    Cuando respondo "No"
    Entonces el cómic sigue en "Mis cómics"
    Cuando pulso "Eliminar" en el cómic desde "Mis cómics"
    Y respondo "Sí"
    Entonces veo el aviso de que el cómic se eliminó
    Y el cómic ya no aparece en "Mis cómics"
