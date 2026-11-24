# Casos de caja negra — M5 · Favoritos, rutas protegidas, 404 y tiempo real

Responsable: Rogelio Sosa · Ticket: KAN-69 (subtarea KAN-81, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado.

## Casos planeados

- [ ] **FAV-01** (EP, Alta; RF-07): Con sesión, agregar un cómic a favoritos → aparece en la lista en 1 s o menos
- [ ] **FAV-02** (EP, Alta; RF-07): Sin sesión, agregar a favoritos → invita a iniciar sesión y no cambia nada
- [ ] **FAV-03** (EP, Media; RF-07): Agregar el mismo cómic dos veces → una sola entrada
- [ ] **FAV-04** (ST, Alta; RF-07): Los favoritos se mantienen al recargar y al cerrar y abrir sesión
- [ ] **FAV-05** (BVA, Media; RF-07): Lista con 0 favoritos → estado vacío; quitar el único favorito → vuelve al estado vacío
- [ ] **FAV-06** (EP, Alta; RF-07, RNF-06): `GET /favorites` sin token → 401
- [ ] **NAV-01** (EP, Media; KAN-27): Ruta inexistente `/xyz` → página 404
- [ ] **NAV-02** (DT, Alta; RNF-06): Lector entra a `/panel` → se redirige a `/acceso-denegado`
- [ ] **NAV-03** (EP, Alta; RF-07, RNF-06): Sin sesión entra a `/favoritos` → `/login?returnUrl=/favoritos`; al iniciar sesión vuelve a `/favoritos`
- [ ] **NAV-04** (EP, Baja; RF-01): Con sesión entra a `/login` o `/registro` → se redirige (guestGuard)
- [ ] **NAV-05** (DT, Media; RNF-06): Directiva `hasRole`: muestra u oculta cada acción según el rol
- [ ] **RT-01** (ST, Alta; RF-09): Publicador sube un capítulo en la ventana A → la ventana B, de otro usuario, muestra el aviso sin recargar
- [ ] **RT-02** (ST, Media; RF-09): Se detiene la API → indicador "Reconectando"; al volver → "Conectado" y la lista se resincroniza
- [ ] **RT-03** (ST, Media; RF-09, RF-02): Cerrar sesión → la conexión de Socket.IO se cierra
- [ ] **RT-04** (EP, Alta; RF-09, RNF-06): Conexión al socket sin token o con token inválido → se rechaza con "Necesitas iniciar sesión."
- [ ] **RT-05** (DT, Media; RF-09): El aviso de nuevo capítulo solo llega a quien tiene el cómic en favoritos (RN-08)
- [ ] **RT-06** (EP, Media; RF-09): Navegar varias veces entre vistas → cada evento llega una sola vez (sin listeners duplicados)

## Casos detallados

<!-- Pega aquí la plantilla por cada caso. -->
