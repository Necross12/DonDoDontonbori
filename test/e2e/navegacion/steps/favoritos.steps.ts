import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Given, Then, When } from '@cucumber/cucumber';
import { API, ESPERA_MS, rutaActual, type Mundo } from '../../support/mundo';
import { FavoritesPage } from '../pages/FavoritesPage';
import { LoginPage } from '../pages/LoginPage';

const usuarios: { email: string; password: string; role: string }[] = JSON.parse(
  readFileSync(join(__dirname, '../../../fixtures/usuarios.json'), 'utf8'),
).seed;

const usuarioConRol = (rol: string) => usuarios.find((usuario) => usuario.role === rol)!;

Given('que no he iniciado sesión', async function (this: Mundo) {
  await new LoginPage(this.driver).esperarSinSesion();
});

Given('que inicié sesión como {string}', async function (this: Mundo, rol: string) {
  const { email, password } = usuarioConRol(rol);
  const login = new LoginPage(this.driver);
  await login.abrir();
  await login.iniciarSesion(email, password);
});

// Se limpia por la API para que el escenario se pueda repetir sin reiniciar el entorno.
Given(
  '{string} no está en los favoritos del {string}',
  async (comicId: string, rol: string): Promise<void> => {
    const { email, password } = usuarioConRol(rol);
    const sesion = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    assert.equal(sesion.status, 200);
    const { token } = (await sesion.json()) as { token: string };
    const borrado = await fetch(`${API}/favorites/${comicId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(borrado.status, 200);
  },
);

When('inicio sesión como {string}', async function (this: Mundo, rol: string) {
  const { email, password } = usuarioConRol(rol);
  await new LoginPage(this.driver).iniciarSesion(email, password);
});

Then('estoy en el login con returnUrl {string}', async function (this: Mundo, destino: string) {
  const esperada = `/login?returnUrl=${encodeURIComponent(destino)}`;
  await this.driver.wait(async () => (await rutaActual(this.driver)) === esperada, ESPERA_MS);
});

When('pulso el corazón de {string}', async function (this: Mundo, titulo: string) {
  await (await new FavoritesPage(this.driver).corazon(titulo)).click();
});

Then('el corazón de {string} está apagado', async function (this: Mundo, titulo: string) {
  const corazon = await new FavoritesPage(this.driver).corazon(titulo);
  assert.equal(await corazon.getAttribute('aria-pressed'), 'false');
});

Then('el corazón de {string} está encendido', async function (this: Mundo, titulo: string) {
  const corazon = await new FavoritesPage(this.driver).corazon(titulo);
  await this.driver.wait(
    async () => (await corazon.getAttribute('aria-pressed')) === 'true',
    ESPERA_MS,
  );
  assert.equal(await corazon.getAttribute('aria-label'), 'Quitar de favoritos');
});

When('entro a Favoritos desde el menú', async function (this: Mundo) {
  await new FavoritesPage(this.driver).abrirDesdeElMenu();
});

Then(
  '{string} aparece en mis favoritos en {int} segundo o menos',
  async function (this: Mundo, titulo: string, segundos: number) {
    await new FavoritesPage(this.driver).esperarTarjeta(titulo, segundos * 1000);
  },
);

// Al recargar se pierde lo que había en memoria: la tarjeta solo puede venir de la API.
Then('{string} sigue en mis favoritos', async function (this: Mundo, titulo: string) {
  await new FavoritesPage(this.driver).esperarTarjeta(titulo, ESPERA_MS);
});
