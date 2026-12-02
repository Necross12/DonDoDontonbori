# language: es
# Pruebas de aceptación de favoritos, rutas protegidas y 404 (M5, KAN-92). Se ejecutan con
# playwright-bdd: `npm run test:playwright` genera las pruebas (bddgen) y las corre con Playwright.
# Step definitions: pasos/favoritos.steps.ts · Page Objects: ../paginas/favoritos-page.ts y estado-page.ts
# Adaptado de los escenarios con Selenium de la rama test/KAN-92-e2e-navegacion (Rogelio Sosa).

Característica: Favoritos y rutas protegidas
  Como lector
  Quiero guardar mis cómics favoritos y que la aplicación me lleve a donde corresponde
  Para no perderme entre las rutas que necesitan sesión o permisos

  # Falla a propósito (@fail) mientras KAN-27 no active la página 404: la ruta "**" sigue
  # comentada en app.routes.ts. Cuando se corrija, Playwright avisará y hay que quitar la etiqueta.
  @fail
  Escenario: NAV-01 una ruta inexistente muestra la página 404
    Cuando abro la ruta "/xyz"
    Entonces se muestra la página de error "404"

  Escenario: NAV-02 un lector no puede entrar al panel
    Dado que inicié sesión como "lector@dondo.test"
    Cuando abro la ruta "/panel"
    Entonces estoy en la ruta "/acceso-denegado"
    Y se muestra la página de error "403"

  Escenario: NAV-03 un visitante entra a favoritos y vuelve tras iniciar sesión
    Cuando abro la ruta "/favoritos"
    Entonces estoy en el inicio de sesión con returnUrl "/favoritos"
    Cuando entro con la cuenta "lector@dondo.test"
    Entonces estoy en la ruta "/favoritos"

  Escenario: FAV-01 un lector agrega un cómic a favoritos
    Dado que inicié sesión como "lector@dondo.test"
    Y "absolute-batman" no está en los favoritos de "lector@dondo.test"
    Y que estoy en el catálogo
    Cuando busco "Absolute" por "Cómic"
    Y pulso el corazón de "Absolute Batman"
    Entonces el corazón de "Absolute Batman" queda encendido
    Cuando entro a Favoritos desde el menú
    Entonces "Absolute Batman" aparece en mis favoritos en 1 segundo o menos
    Cuando recargo la página
    Entonces "Absolute Batman" sigue en mis favoritos
