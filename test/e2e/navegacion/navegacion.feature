# language: es
Característica: Navegación entre favoritos y rutas protegidas
  Como lector, quiero que la aplicación me guíe correctamente entre favoritos y rutas protegidas.

  Escenario: NAV-01: una ruta inexistente muestra la página 404
    Cuando abro la ruta "/xyz"
    Entonces veo la página 404
    Y guardo la captura "NAV-01"
    Cuando pulso Volver al catálogo
    Entonces estoy en la ruta "/catalogo"
