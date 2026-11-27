import { test, expect } from '@playwright/test';

// Pruebas de humo: solo necesitan el frontend, no el backend ni la base de datos.
test('la portada carga y enlaza al catálogo', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('DonDoDontonbori');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Lee, guarda y sigue tus cómics favoritos',
  );
  await expect(page.getByRole('link', { name: 'Explorar catálogo' })).toHaveAttribute(
    'href',
    '/catalogo',
  );
});

test('el formulario de inicio de sesión se muestra', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  await expect(page.getByLabel('Correo')).toBeVisible();
  await expect(page.getByLabel('Contraseña')).toBeVisible();
});
