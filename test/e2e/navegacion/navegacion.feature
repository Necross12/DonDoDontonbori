# language: es
Característica: Navegación entre favoritos y rutas protegidas
  Como lector, quiero que la aplicación me guíe correctamente entre favoritos y rutas protegidas.

  Escenario: NAV-01: una ruta inexistente muestra la página 404
    Cuando abro la ruta "/xyz"
    Entonces veo la página 404
    Y guardo la captura "NAV-01"
    Cuando pulso Volver al catálogo
    Entonces estoy en la ruta "/catalogo"

  Escenario: NAV-03: un visitante entra a favoritos y vuelve tras iniciar sesión
    Dado que no he iniciado sesión
    Cuando abro la ruta "/favoritos"
    Entonces estoy en el login con returnUrl "/favoritos"
    Cuando inicio sesión como "reader"
    Entonces estoy en la ruta "/favoritos"
    Y guardo la captura "NAV-03"

  Escenario: FAV-01: un lector agrega un cómic a favoritos
    Dado que inicié sesión como "reader"
    Y "absolute-batman" no está en los favoritos del "reader"
    Cuando abro la ruta "/catalogo"
    Entonces el corazón de "Absolute Batman" está apagado
    Cuando pulso el corazón de "Absolute Batman"
    Entonces el corazón de "Absolute Batman" está encendido
    Cuando entro a Favoritos desde el menú
    Entonces "Absolute Batman" aparece en mis favoritos en 1 segundo o menos
    Cuando recargo la página
    Entonces "Absolute Batman" sigue en mis favoritos
    Y guardo la captura "FAV-01"
