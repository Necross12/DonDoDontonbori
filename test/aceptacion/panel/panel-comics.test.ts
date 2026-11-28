/*
Pruebas de aceptación del panel de cómics (M4). Los escenarios están escritos en
panel-comics.feature; cada test() tiene el nombre de su Escenario y sus pasos van marcados.
Se usa la cuenta de admin porque es la única que puede eliminar (RET-02). Los títulos llevan la
hora para que un reintento en CI no choque con un cómic que ya creó el intento anterior.
*/
import { expect, test, type APIRequestContext } from '@playwright/test';
import { usuarioDePrueba } from '../../compartido/datos';
import { ComicFormPage } from '../paginas/comic-form-page';
import { LoginPage } from '../paginas/login-page';
import { PanelComicsPage } from '../paginas/panel-comics-page';

const admin = usuarioDePrueba('admin@dondo.test');
const API = 'http://localhost:3000';

const unico = (titulo: string) => `${titulo} ${Date.now()}`;

/** Crea un cómic "En publicación" por la API con la sesión del admin (no depende de otro escenario). */
async function crearPorApi(request: APIRequestContext, titulo: string): Promise<void> {
  const login = await request.post(`${API}/auth/login`, {
    data: { email: admin.email, password: admin.password },
  });
  const { token } = (await login.json()) as { token: string };
  const creado = await request.post(`${API}/comics`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      title: titulo,
      description: 'Cómic creado por la prueba de aceptación del panel.',
      publisher: 'DonDo Pruebas',
      cover: '/recursos/portada-default.jpg',
      status: 'ongoing',
      genres: ['Acción'],
      // El formulario pide al menos un escritor y un dibujante para poder guardar al editar
      involved: [
        { name: 'Gon', role: 'writer' },
        { name: 'Ana', role: 'artist' },
      ],
    },
  });
  expect(creado.status()).toBe(201);
}

test.describe('Característica: Administrar cómics desde el panel', () => {
  let panel: PanelComicsPage;
  let formulario: ComicFormPage;

  test.beforeEach(async ({ page }) => {
    panel = new PanelComicsPage(page);
    formulario = new ComicFormPage(page);

    // Antecedentes: Dado que inicié sesión como "admin@dondo.test"
    const login = new LoginPage(page);
    await login.abrir();
    await login.entrar(admin.email, admin.password);
    await expect(login.salir).toBeVisible();
  });

  test('PAN-01 crear un cómic con datos válidos', async ({ page }) => {
    const titulo = unico('Cómic E2E');

    // Cuando abro "Nuevo cómic" y lleno el formulario
    await formulario.abrirNuevo();
    await formulario.llenarNuevo({
      titulo,
      sinopsis: 'Un cómic creado desde la prueba de aceptación del panel.',
      editorial: 'DonDo Pruebas',
      escritores: 'Gon',
      dibujantes: 'Ana',
      estado: 'En publicación',
      tags: ['Acción'],
    });
    // Y guardo
    await formulario.guardar.click();

    // Entonces veo el aviso y el cómic aparece en "Mis cómics" con el estado "En publicación"
    await expect(panel.aviso('Cómic creado correctamente.')).toBeVisible();
    await expect(page).toHaveURL(/\/panel\/comics$/);
    await panel.buscar(titulo);
    await expect(panel.estadoDe(titulo)).toHaveText('En publicación');
    await page.screenshot({ path: test.info().outputPath('comic-creado.png') });
  });

  test('EST-01 editar el estado de un cómic', async ({ page, request }) => {
    const titulo = unico('Cómic E2E para editar');

    // Dado que existe un cómic "En publicación"
    await crearPorApi(request, titulo);
    await panel.abrir();
    await panel.buscar(titulo);
    await expect(panel.estadoDe(titulo)).toHaveText('En publicación');

    // Cuando lo edito, cambio el estado a "En pausa" y guardo
    await panel.editar(titulo);
    await expect(formulario.titulo).toHaveValue(titulo);
    await formulario.cambiarEstado('En pausa');
    await formulario.guardar.click();

    // Entonces veo el aviso y aparece con el estado "En pausa"
    await expect(panel.aviso('Cómic actualizado correctamente.')).toBeVisible();
    await panel.buscar(titulo);
    await expect(panel.estadoDe(titulo)).toHaveText('En pausa');
    await page.screenshot({ path: test.info().outputPath('comic-en-pausa.png') });
  });

  test('RET-01 eliminar un cómic pidiendo confirmación', async ({ page, request }) => {
    const titulo = unico('Cómic E2E para eliminar');

    // Dado que existe un cómic creado para esta prueba
    await crearPorApi(request, titulo);
    await panel.abrir();
    await panel.buscar(titulo);
    await expect(panel.fila(titulo)).toBeVisible();

    // Cuando pulso "Eliminar" → se pide confirmación con el título del cómic
    await panel.pedirEliminar(titulo);
    await expect(panel.dialogo).toContainText(`¿Deseas eliminar "${titulo}"?`);

    // Cuando respondo "No" → el cómic sigue en la lista
    await panel.responderConfirmacion('No');
    await expect(panel.dialogo).toBeHidden();
    await expect(panel.fila(titulo)).toBeVisible();

    // Cuando pulso "Eliminar" otra vez y respondo "Sí" → aviso y ya no aparece
    await panel.pedirEliminar(titulo);
    await panel.responderConfirmacion('Sí');
    await expect(panel.aviso(`"${titulo}" se eliminó correctamente.`)).toBeVisible();
    await expect(panel.sinResultados).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('comic-eliminado.png') });
  });
});
