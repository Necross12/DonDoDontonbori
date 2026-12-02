# language: es
# Pruebas de aceptación de autenticación (M1, KAN-84). Se ejecutan con playwright-bdd:
# `npm run test:playwright` genera las pruebas de este archivo (bddgen) y las corre con Playwright.
# Step definitions: pasos/autenticacion.steps.ts · Page Objects: ../paginas/login-page.ts y registro-page.ts
# Las cuentas son las de test/compartido/datos/usuarios.csv; sesion.test.ts sigue siendo el ejemplo
# de prueba con Page Object sin Gherkin (AUTH-11).

Característica: Iniciar sesión y crear cuenta
  Como lector
  Quiero entrar con mi cuenta o crear una nueva
  Para usar favoritos y las demás funciones con sesión

  Escenario: AUTH-01 entrar con una cuenta de lector
    Cuando inicio sesión con "lector@dondo.test" y su contraseña
    Entonces llego al catálogo con la sesión iniciada

  Escenario: AUTH-08 entrar con una contraseña incorrecta
    Cuando inicio sesión con "lector@dondo.test" y la contraseña "Incorrecta123"
    Entonces veo el error de inicio de sesión "Correo o contraseña incorrectos."
    Y sigo en la pantalla de inicio de sesión

  Escenario: AUTH-02 crear una cuenta con una contraseña de 7 caracteres
    Cuando lleno el registro con una contraseña de 7 caracteres
    Y envío el registro
    Entonces el campo "Contraseña" del registro muestra "Escribe al menos 8 caracteres."
    Y sigo en la pantalla de registro

  Escenario: AUTH-12 un token alterado cierra la sesión y pide volver a entrar
    Dado que inicié sesión como "lector@dondo.test"
    Cuando alguien altera el token guardado en el navegador
    Y abro la ruta "/favoritos" con ese token
    Entonces me manda al inicio de sesión para volver a "/favoritos"
    Y veo el aviso de sesión vencida "Tu sesión expiró o ya no es válida. Inicia sesión de nuevo."
