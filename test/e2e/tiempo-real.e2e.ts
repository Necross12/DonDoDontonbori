/* Flujo 4: tiempo real. Dos sesiones de navegador en la misma prueba: lo que hace una
   (crear un cómic) se refleja en la otra sin recargar. Usa el Socket.IO de la API real. */
import { expect, test } from '@playwright/test';
import { borrarComicPorTitulo, crearComicApi } from './api';
import { env, estadoDe, tituloUnico } from './entorno';

test('un cómic creado por otra sesión aparece en el catálogo sin recargar', async ({
  browser,
  request,
}) => {
  const titulo = tituloUnico('E2E Realtime');

  // Sesión A: lector mirando el catálogo, filtrado por el título que aún no existe
  const contextoLector = await browser.newContext({
    baseURL: env.baseUrl,
    storageState: estadoDe('reader'),
  });
  const lector = await contextoLector.newPage();

  try {
    await lector.goto('/catalogo');
    await expect(lector.getByRole('status').filter({ hasText: 'Conectado' })).toBeVisible();
    await lector.getByRole('searchbox', { name: 'Buscar' }).fill(titulo);
    await expect(lector.getByText('No hay cómics que coincidan con la búsqueda.')).toBeVisible();

    // Sesión B: el admin crea el cómic (por la API, con su propia conexión)
    await crearComicApi(request, 'admin', titulo);

    // La sesión A lo ve sin recargar la página
    await expect(lector.locator('app-comic-card').filter({ hasText: titulo })).toBeVisible();
  } finally {
    await borrarComicPorTitulo(request, titulo);
    await contextoLector.close();
  }
});
