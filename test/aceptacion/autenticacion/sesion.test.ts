/*
Prueba de aceptación (única de autenticación): con la cuenta de lector, entrar y después salir.
Playwright levanta solo el frontend (:4200) y la API de pruebas con MongoDB en memoria (:3000),
que ya trae las cuentas del README (test/compartido/datos/usuarios.csv).
*/
import { expect, test } from '@playwright/test';
import { usuarioDePrueba } from '../../compartido/datos';

const lector = usuarioDePrueba('lector@dondo.test');

test('AUTH-11 con la cuenta de lector entrar y después salir', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Correo').fill(lector.email);
  await page.getByLabel('Contraseña').fill(lector.password);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  // El lector entra al catálogo y el header cambia a "Salir"
  await expect(page).toHaveURL(/\/catalogo$/);
  const salir = page.getByRole('button', { name: 'Salir' });
  await expect(salir).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('lector-con-sesion.png') });

  await salir.click();

  await expect(page.getByText('Cerraste sesión.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Iniciar sesión' })).toBeVisible();
  await expect(salir).toBeHidden();
});
