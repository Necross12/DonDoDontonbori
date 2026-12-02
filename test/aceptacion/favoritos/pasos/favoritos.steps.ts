import { expect } from '@playwright/test';
import { usuarioDePrueba } from '../../../compartido/datos';
import { API, Given, Then, When } from './fixtures';

// --- Navegación y rutas protegidas -----------------------------------------------------------

When('abro la ruta {string}', async ({ page }, ruta: string) => {
  await page.goto(ruta);
});

When('recargo la página', async ({ page }) => {
  await page.reload();
});

Then('estoy en la ruta {string}', async ({ page }, ruta: string) => {
  await expect(page).toHaveURL((url) => url.pathname + url.search === ruta);
});

Then('se muestra la página de error {string}', async ({ estado }, codigo: string) => {
  await expect(estado.codigo(codigo)).toBeVisible();
  await expect(estado.volverAlCatalogo).toBeVisible();
});

Then(
  'estoy en el inicio de sesión con returnUrl {string}',
  async ({ page, login }, destino: string) => {
    await expect(page).toHaveURL(
      (url) => url.pathname === '/login' && url.searchParams.get('returnUrl') === destino,
    );
    await expect(login.iniciarSesion).toBeVisible();
  },
);

When('entro con la cuenta {string}', async ({ login }, email: string) => {
  const cuenta = usuarioDePrueba(email);
  await login.entrar(cuenta.email, cuenta.password);
});

// --- Favoritos ------------------------------------------------------------------------------

// Se limpia por la API para que el escenario se pueda repetir sin reiniciar el entorno.
Given(
  '{string} no está en los favoritos de {string}',
  async ({ request }, comicId: string, email: string) => {
    const cuenta = usuarioDePrueba(email);
    const sesion = await request.post(`${API}/auth/login`, {
      data: { email: cuenta.email, password: cuenta.password },
    });
    expect(sesion.status()).toBe(200);
    const { token } = (await sesion.json()) as { token: string };

    const borrado = await request.delete(`${API}/favorites/${comicId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(borrado.status()).toBe(200);
  },
);

When('pulso el corazón de {string}', async ({ favoritos }, titulo: string) => {
  await expect(favoritos.corazon(titulo)).toHaveAttribute('aria-pressed', 'false');
  await favoritos.corazon(titulo).click();
});

Then('el corazón de {string} queda encendido', async ({ favoritos }, titulo: string) => {
  await expect(favoritos.corazon(titulo)).toHaveAttribute('aria-pressed', 'true');
  await expect(favoritos.corazon(titulo)).toHaveAttribute('aria-label', 'Quitar de favoritos');
});

When('entro a Favoritos desde el menú', async ({ favoritos }) => {
  await favoritos.abrirDesdeElMenu();
});

Then(
  '{string} aparece en mis favoritos en {int} segundo o menos',
  async ({ favoritos }, titulo: string, segundos: number) => {
    await expect(favoritos.tarjeta(titulo)).toBeVisible({ timeout: segundos * 1000 });
  },
);

// Al recargar se pierde lo que había en memoria: la tarjeta solo puede venir de la API.
Then('{string} sigue en mis favoritos', async ({ favoritos }, titulo: string) => {
  await expect(favoritos.titulo).toBeVisible();
  await expect(favoritos.tarjeta(titulo)).toBeVisible();
});
