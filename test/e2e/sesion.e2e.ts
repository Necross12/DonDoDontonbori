/* Flujo 2: sesión y redirección contra la API real. */
import { expect, test } from '@playwright/test';
import { LoginPage } from '../aceptacion/paginas/login-page';
import { cuenta, env } from './entorno';

test.use({ storageState: { cookies: [], origins: [] } });

test('una ruta privada sin sesión redirige al login y regresa a ella al entrar', async ({
  page,
}) => {
  const admin = cuenta('admin');
  const login = new LoginPage(page);

  await page.goto('/panel/comics');
  await expect(page).toHaveURL(/\/login\?returnUrl=%2Fpanel%2Fcomics/);

  await login.entrar(admin.email, admin.password);

  await expect(page).toHaveURL(/\/panel\/comics$/);
  await expect(login.salir).toBeVisible();
});

test('credenciales inválidas muestran el mensaje que regresa la API', async ({ page, request }) => {
  const credenciales = {
    email: cuenta('reader').email,
    password: `ClaveIncorrecta-e2e-${Date.now()}`,
  };

  // El mensaje esperado es el que responde la API real a estas mismas credenciales
  const api = await request.post(`${env.apiUrl}/auth/login`, { data: credenciales });
  expect(api.status()).toBe(401);
  const { message } = (await api.json()) as { message: string };
  expect(message).toBeTruthy();

  const login = new LoginPage(page);
  await login.abrir();
  await login.entrar(credenciales.email, credenciales.password);

  await expect(page.getByRole('alert').filter({ hasText: message })).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
  await expect(login.salir).toBeHidden();
});
