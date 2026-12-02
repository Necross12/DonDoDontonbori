import { expect } from '@playwright/test';
import { usuarioDePrueba } from '../../../compartido/datos';
import { Then, When } from './fixtures';

// --- Inicio de sesión ------------------------------------------------------------------------

When('inicio sesión con {string} y su contraseña', async ({ login }, email: string) => {
  const cuenta = usuarioDePrueba(email);
  await login.abrir();
  await login.entrar(cuenta.email, cuenta.password);
});

When(
  'inicio sesión con {string} y la contraseña {string}',
  async ({ login }, email: string, contrasena: string) => {
    await login.abrir();
    await login.entrar(email, contrasena);
  },
);

Then('llego al catálogo con la sesión iniciada', async ({ page, login }) => {
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(login.salir).toBeVisible();
  await expect(login.enlaceIniciarSesion).toBeHidden();
});

Then('veo el error de inicio de sesión {string}', async ({ page }, mensaje: string) => {
  await expect(page.locator('form').getByRole('alert').filter({ hasText: mensaje })).toBeVisible();
});

Then('sigo en la pantalla de inicio de sesión', async ({ page, login }) => {
  await expect(page).toHaveURL(/\/login/);
  await expect(login.salir).toBeHidden();
});

// --- Registro --------------------------------------------------------------------------------

When(
  'lleno el registro con una contraseña de {int} caracteres',
  async ({ registro }, largo: number) => {
    await registro.abrir();
    await registro.llenar({
      nombre: 'Registro E2E',
      // Un correo distinto en cada corrida para no chocar con una cuenta anterior
      correo: `registro-${Date.now()}@dondo.test`,
      contrasena: 'a'.repeat(largo - 1) + '1',
    });
  },
);

When('envío el registro', async ({ registro }) => {
  await registro.enviar();
});

Then(
  'el campo {string} del registro muestra {string}',
  async ({ registro }, campo: string, mensaje: string) => {
    const control = campo === 'Contraseña' ? registro.contrasena : registro.nombre;
    await expect(registro.errorDe(control)).toHaveText(mensaje);
  },
);

Then('sigo en la pantalla de registro', async ({ page }) => {
  await expect(page).toHaveURL(/\/registro$/);
});

// --- Token alterado (AUTH-12) ----------------------------------------------------------------

When('alguien altera el token guardado en el navegador', async ({ page }) => {
  await page.evaluate(() => {
    const token = localStorage.getItem('dondo.token') ?? '';
    // Cambiar la firma (la última parte del JWT) hace que la API ya no lo acepte
    const [cabecera, datos] = token.split('.');
    localStorage.setItem('dondo.token', `${cabecera}.${datos}.firma-alterada`);
  });
});

When('abro la ruta {string} con ese token', async ({ page }, ruta: string) => {
  await page.goto(ruta);
});

Then(
  'me manda al inicio de sesión para volver a {string}',
  async ({ page, login }, ruta: string) => {
    await expect(page).toHaveURL(new RegExp(`/login\\?returnUrl=${encodeURIComponent(ruta)}$`));
    await expect(login.salir).toBeHidden();
  },
);

Then('veo el aviso de sesión vencida {string}', async ({ page }, mensaje: string) => {
  await expect(page.getByRole('alert').filter({ hasText: mensaje })).toBeVisible();
});
