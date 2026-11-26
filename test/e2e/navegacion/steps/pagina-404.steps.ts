import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import type { Mundo } from '../../support/mundo';
import { NotFoundPage } from '../pages/NotFoundPage';

Then('veo la página 404', async function (this: Mundo) {
  const pagina = new NotFoundPage(this.driver);
  assert.equal(await pagina.textoDelCodigo(), '404');
  assert.equal(await pagina.textoDelMensaje(), 'No encontramos la página que buscas.');
});

When('pulso Volver al catálogo', async function (this: Mundo) {
  await new NotFoundPage(this.driver).volverAlCatalogo();
});
