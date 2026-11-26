import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import { ESPERA_MS, guardarCaptura, rutaActual, WEB, type Mundo } from '../../support/mundo';

When('abro la ruta {string}', async function (this: Mundo, ruta: string) {
  await this.driver.get(`${WEB}${ruta}`);
});

When('recargo la página', async function (this: Mundo) {
  await this.driver.navigate().refresh();
});

Then('estoy en la ruta {string}', async function (this: Mundo, ruta: string) {
  await this.driver
    .wait(async () => (await rutaActual(this.driver)) === ruta, ESPERA_MS)
    .catch(
      () => undefined, // la aserción de abajo muestra la ruta en la que se quedó
    );
  assert.equal(await rutaActual(this.driver), ruta);
});

Then('guardo la captura {string}', async function (this: Mundo, nombre: string) {
  await guardarCaptura(this.driver, nombre);
});
