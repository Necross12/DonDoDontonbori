import { expect } from '@playwright/test';
import { Given, Then, When } from './fixtures';

Given('que estoy en el catálogo', async ({ catalogo }) => {
  await catalogo.abrir();
});

When('busco {string} por {string}', async ({ catalogo }, texto: string, criterio: string) => {
  await catalogo.buscar(texto, criterio);
});

When('voy a la última página del catálogo', async ({ catalogo }) => {
  await catalogo.irALaUltimaPagina();
});

Then('el catálogo muestra solo el cómic {string}', async ({ catalogo }, titulo: string) => {
  await expect(catalogo.titulos()).toHaveText([titulo]);
});

Then('el catálogo dice {string}', async ({ catalogo }, texto: string) => {
  await expect(catalogo.mensaje(texto)).toBeVisible();
  await expect(catalogo.tarjetas).toHaveCount(0);
});

Then(
  'el botón {string} de la paginación está deshabilitado',
  async ({ catalogo }, nombre: string) => {
    await expect(nombre === 'Siguiente' ? catalogo.siguiente : catalogo.anterior).toBeDisabled();
  },
);

Then('el botón {string} de la paginación está habilitado', async ({ catalogo }, nombre: string) => {
  await expect(nombre === 'Siguiente' ? catalogo.siguiente : catalogo.anterior).toBeEnabled();
});

Then(
  'todos los cómics de la página son de la editorial {string}',
  async ({ catalogo }, editorial: string) => {
    await expect(catalogo.editoriales().first()).toHaveText(editorial);
    const editoriales = await catalogo.editoriales().allTextContents();
    expect(editoriales.length).toBeGreaterThan(0);
    expect(editoriales.map((texto) => texto.trim())).toEqual(editoriales.map(() => editorial));
  },
);
