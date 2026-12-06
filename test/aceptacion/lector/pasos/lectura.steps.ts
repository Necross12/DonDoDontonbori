import { expect } from '@playwright/test';
import { Given, Then, When } from './fixtures';

// --- Detalle ---------------------------------------------------------------------------------

Given('que estoy en el detalle del cómic {string}', async ({ detalle }, id: string) => {
  await detalle.abrir(id);
  await expect(detalle.titulo).toBeVisible();
});

When('abro el detalle del cómic {string}', async ({ detalle }, id: string) => {
  await detalle.abrir(id);
});

Then('veo el título {string} con su portada y su sinopsis', async ({ detalle }, titulo: string) => {
  await expect(detalle.titulo).toHaveText(titulo);
  await expect(detalle.portada).toHaveAttribute('alt', `Portada de ${titulo}`);
  // La portada se descargó de verdad (si falla, naturalWidth es 0)
  await expect
    .poll(() => detalle.portada.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await expect(detalle.sinopsis).not.toBeEmpty();
});

Then(
  'la ficha dice {string} en {string} y {string} en {string}',
  async ({ detalle }, valor1: string, dato1: string, valor2: string, dato2: string) => {
    await expect(detalle.dato(dato1)).toHaveText(valor1);
    await expect(detalle.dato(dato2)).toHaveText(valor2);
  },
);

Then(
  'veo {int} capítulos, del {string} al {string}',
  async ({ detalle }, total: number, primero: string, ultimo: string) => {
    await expect(detalle.capitulos).toHaveCount(total);
    await expect(detalle.etiquetaDelCapitulo(0)).toHaveText(primero);
    await expect(detalle.etiquetaDelCapitulo(total - 1)).toHaveText(ultimo);
  },
);

Then('veo la página 404', async ({ detalle }) => {
  await expect(detalle.paginaNoEncontrada).toBeVisible();
});

When('presiono el ojo del capítulo {int}', async ({ detalle }, numero: number) => {
  await detalle.alternarLecturaDelCapitulo(numero - 1);
});

Then(
  'el capítulo {int} aparece como {string}',
  async ({ detalle }, numero: number, estado: string) => {
    const ojo = detalle.estadoDelCapitulo(numero - 1);
    const leido = estado === 'Leído';
    await expect(ojo).toHaveAttribute('aria-pressed', String(leido));
    if (leido) await expect(ojo).toHaveClass(/is-read/);
    else await expect(ojo).not.toHaveClass(/is-read/);
  },
);

Then('sigo en el detalle del cómic {string}', async ({ page }, id: string) => {
  await expect(page).toHaveURL(new RegExp(`/comics/${id}$`));
});

// --- Lector ----------------------------------------------------------------------------------

Given(
  'que estoy leyendo el capítulo {int} del cómic {string}',
  async ({ lector }, capitulo: number, id: string) => {
    await lector.abrir(id, capitulo);
  },
);

When('elijo el {string}', async ({ detalle }, etiqueta: string) => {
  await detalle.elegirCapitulo(etiqueta);
});

When('paso al capítulo siguiente', async ({ lector }) => {
  await lector.irAlSiguiente();
});

When('vuelvo al cómic', async ({ lector }) => {
  await lector.irAlComic();
});

Then('el lector muestra el {string}', async ({ lector }, etiqueta: string) => {
  await expect(lector.capituloActual).toHaveText(etiqueta);
  await expect(lector.visor).toBeVisible();
});

Then('el visor carga el PDF {string}', async ({ lector }, ruta: string) => {
  await expect(lector.visor).toHaveAttribute('src', ruta);
  const archivo = await lector.descargarArchivoDelVisor();
  expect(archivo.status()).toBe(200);
  expect(archivo.headers()['content-type']).toContain('application/pdf');
});

Then('aparece el enlace {string}', async ({ lector }, nombre: string) => {
  await expect(lector.enlace(nombre)).toBeVisible();
});

Then('no aparece el enlace {string}', async ({ lector }, nombre: string) => {
  await expect(lector.enlace(nombre)).toHaveCount(0);
});

Then('veo el mensaje {string}', async ({ lector }, texto: string) => {
  await expect(lector.mensaje(texto)).toBeVisible();
});
