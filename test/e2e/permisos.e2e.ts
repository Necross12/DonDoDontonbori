/* Flujo 3: permisos. Lo restringido no aparece y las rutas restringidas muestran 403. */
import { expect, test } from '@playwright/test';
import { ComicListPage } from '../aceptacion/paginas/comic-list-page';
import { EstadoPage } from '../aceptacion/paginas/estado-page';
import { borrarComicPorTitulo, crearComicApi } from './api';
import { estadoDe, tituloUnico } from './entorno';

test.describe('lector', () => {
  test.use({ storageState: estadoDe('reader') });

  test('no ve el enlace al panel y las rutas restringidas muestran acceso denegado', async ({
    page,
  }) => {
    await page.goto('/catalogo');
    await expect(page.getByRole('button', { name: 'Salir' })).toBeVisible(); // sesión restaurada
    await expect(page.getByRole('link', { name: 'Panel', exact: true })).toHaveCount(0);

    for (const ruta of ['/panel', '/panel/comics', '/panel/comics/nuevo', '/panel/usuarios']) {
      await page.goto(ruta);
      await expect(page).toHaveURL(/\/acceso-denegado$/);
      await expect(new EstadoPage(page).codigo('403')).toBeVisible();
    }
  });
});

test.describe('publicador', () => {
  test.use({ storageState: estadoDe('publisher') });

  test('puede editar su cómic pero no ve Eliminar ni entra a usuarios', async ({
    page,
    request,
  }) => {
    const titulo = tituloUnico('E2E Permisos');
    const lista = new ComicListPage(page);

    try {
      await crearComicApi(request, 'publisher', titulo);

      await lista.abrir();
      await lista.buscar(titulo);
      await expect(lista.fila(titulo)).toBeVisible();
      await expect(lista.fila(titulo).getByRole('link', { name: 'Editar' })).toBeVisible();
      await expect(lista.fila(titulo).getByRole('button', { name: 'Eliminar' })).toHaveCount(0);

      await page.goto('/panel/usuarios');
      await expect(page).toHaveURL(/\/acceso-denegado$/);
      await expect(new EstadoPage(page).codigo('403')).toBeVisible();
    } finally {
      await borrarComicPorTitulo(request, titulo);
    }
  });
});
