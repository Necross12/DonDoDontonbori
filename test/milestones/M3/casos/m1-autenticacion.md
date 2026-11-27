# Casos de caja negra — M1 · Autenticación y usuarios

Responsable: Diego Orozco · Ticket: KAN-65 (subtarea KAN-73, vence el 25 nov)

Detalla aquí por lo menos 4 de estos casos con la plantilla de [`test-case-template.md`](../test-case-template.md). Los demás pueden quedarse en la forma corta mientras se automatizan. Marca la casilla de cada caso que ya esté detallado. Incluye la **tabla de decisión de permisos por rol** (USR-01).

## Casos planeados

- [ ] **AUTH-01** (EP, Alta; RF-01): Login con `lector@dondo.test` / `Reader12345` → 200 con token y usuario; el header muestra el nombre
- [ ] **AUTH-02** (BVA, Alta; RF-01): Registro con contraseña de 7 caracteres → 400 "La contraseña debe tener al menos 8 caracteres."
- [ ] **AUTH-03** (DT, Alta; RF-15, RNF-06): Lector pide `GET /users` → 403 "No tienes permiso para realizar esta acción."
- [ ] **AUTH-04** (BVA, Media; RF-01): Registro con contraseña de 8 y de 72 caracteres → 201
- [ ] **AUTH-05** (BVA, Media; RF-01): Registro con contraseña de 73 caracteres → 400 "no puede pasar de 72 caracteres"
- [ ] **AUTH-06** (EP, Alta; RF-01): Registro con correo sin @ o vacío → 400 "Escribe un correo válido."; en mayúsculas → 201 y se guarda en minúsculas
- [ ] **AUTH-07** (EP, Alta; RF-01): Registro con un correo que ya existe → 409 "Ya existe una cuenta con ese correo."
- [ ] **AUTH-08** (EP, Alta; RF-01): Login con contraseña incorrecta o correo inexistente → 401 con el mismo mensaje en ambos casos
- [ ] **AUTH-09** (EP, Alta; RF-01, RNF-06): Registro con un campo extra `"role": "admin"` → 400 (esquema estricto); la cuenta no nace como admin
- [ ] **AUTH-10** (EP, Alta; RF-01): Login con Google con un idToken que no se puede verificar (simulado) → 401 "No se pudo autenticar la cuenta."
- [ ] **AUTH-11** (ST, Alta; RF-02): Cerrar sesión → 200; el token anterior en `GET /auth/me` → 401; la app vuelve a una vista pública
- [ ] **AUTH-12** (ST, Alta; RF-01, RNF-06): Token vencido o alterado → la app limpia la sesión y manda a `/login?returnUrl=…` con aviso
- [ ] **AUTH-13** (BVA, Media; RF-01, RNF-06): 20 intentos de login en 15 min → el 20.º responde normal; el 21.º → 429 "Demasiados intentos."
- [ ] **AUTH-14** (BVA, Baja; RF-01): Registro con nombre de 0, 1, 60 y 61 caracteres → 400, 201, 201, 400
- [ ] **AUTH-15** (EP, Media; RF-01): Registro con "Repetir contraseña" distinta (`ILoveMoster` / `ILoveBebe`) → el formulario marca `mismatch` y no llama a la API
- [ ] **USR-01** (DT, Alta; RF-15, RNF-06): Tabla de decisión de permisos: 4 roles × las acciones de la tabla de roles del README → 200/201, 401 o 403 según la tabla
- [ ] **USR-02** (ST, Media; RF-15): Admin cambia a un lector a publicador → la siguiente petición de ese usuario ya puede crear cómics sin volver a iniciar sesión
- [ ] **USR-03** (ST, Alta; RF-15, RNF-06): Admin suspende una cuenta (active → banned) → login 403 "Tu cuenta está suspendida."; su token vigente → 401; al reactivarla vuelve a entrar
- [ ] **USR-04** (EP, Media; RF-15): Admin asigna el rol `superadmin` → 400 "Rol inválido."
- [ ] **USR-05** (EP, Baja; RF nuevo): Con sesión, el header muestra el nombre del usuario; sin sesión no aparece

## Casos detallados

<!-- Pega aquí la plantilla por cada caso. -->
