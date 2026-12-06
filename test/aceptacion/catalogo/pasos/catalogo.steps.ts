import { expect } from '@playwright/test';
import { Given, Then, When } from './fixtures';

function normalizar(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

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

Then(
  'todos los cómics de la página son de la editorial {string}',
  async ({ catalogo }, editorial: string) => {
    const editoriales = catalogo.editoriales();
    const esperada = normalizar(editorial);
    await expect
      .poll(
        async () => {
          const textos = (await editoriales.allTextContents()).map(normalizar);
          return textos.length > 0 && textos.every((texto) => texto === esperada);
        },
        { timeout: 10_000 },
      )
      .toBe(true);
  },
);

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
