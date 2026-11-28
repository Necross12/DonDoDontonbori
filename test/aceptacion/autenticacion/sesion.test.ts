/*
Prueba de aceptación (única de autenticación): con la cuenta de lector, entrar y después salir.
Playwright levanta solo el frontend (:4200) y la API de pruebas con MongoDB en memoria (:3000),
que ya trae las cuentas del README (test/compartido/datos/usuarios.csv).
Ejemplo de prueba con Page Object: los selectores y acciones viven en ../paginas/login-page.ts.
*/
import { expect, test } from '@playwright/test';
import { usuarioDePrueba } from '../../compartido/datos';
import { LoginPage } from '../paginas/login-page';

const lector = usuarioDePrueba('lector@dondo.test');

test('AUTH-11 con la cuenta de lector entrar y después salir', async ({ page }) => {
  const login = new LoginPage(page);

  await login.abrir();
  await login.entrar(lector.email, lector.password);

  // El lector entra al catálogo y el header cambia a "Salir"
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(login.salir).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('lector-con-sesion.png') });

  await login.cerrarSesion();

  await expect(login.avisoSesionCerrada).toBeVisible();
  await expect(login.enlaceIniciarSesion).toBeVisible();
  await expect(login.salir).toBeHidden();
});
