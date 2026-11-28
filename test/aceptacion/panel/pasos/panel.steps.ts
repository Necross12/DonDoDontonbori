/*
Step definitions de panel.feature. Los pasos solo usan los Page Objects (test/aceptacion/paginas/)
y la API de pruebas en :3000 para preparar datos; las cuentas salen de test/compartido/datos.
*/
import { expect } from '@playwright/test';
import { usuarioDePrueba } from '../../../compartido/datos';
import { Given, Then, When } from './fixtures';

const API = 'http://localhost:3000';

const conHora = (titulo: string) => `${titulo} ${Date.now()}`;

/** Pantallas que nombra el .feature y la URL en la que deben estar. */
const PANTALLAS: Record<string, RegExp> = { 'Mis cómics': /\/panel\/comics$/ };

function urlDe(pantalla: string): RegExp {
  const url = PANTALLAS[pantalla];
  if (!url)
    throw new Error(`El .feature nombra una pantalla que los pasos no conocen: ${pantalla}`);
  return url;
}

// ---------- Dado ----------

Given('que inicié sesión como {string}', async ({ login, escenario }, email: string) => {
  const cuenta = usuarioDePrueba(email);
  escenario.email = cuenta.email;
  escenario.password = cuenta.password;

  await login.abrir();
  await login.entrar(cuenta.email, cuenta.password);
  await expect(login.salir).toBeVisible();
});

Given(
  'tengo el cómic {string} en estado {string}',
  async ({ request, escenario }, titulo: string, estado: string) => {
    const status = { 'En publicación': 'ongoing', 'En pausa': 'paused', Finalizado: 'completed' }[
      estado
    ];
    escenario.titulo = conHora(titulo);

    // Se crea por la API con la misma cuenta del escenario, así queda como dueño
    const login = await request.post(`${API}/auth/login`, {
      data: { email: escenario.email, password: escenario.password },
    });
    const { token } = (await login.json()) as { token: string };
    const creado = await request.post(`${API}/comics`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        title: escenario.titulo,
        description: 'Cómic creado por la prueba de aceptación del panel.',
        publisher: 'DonDo Pruebas',
        cover: '/recursos/portada-default.jpg',
        status,
        genres: ['Acción'],
        // El formulario pide al menos un escritor y un dibujante para poder guardar al editar
        involved: [
          { name: 'Gon', role: 'writer' },
          { name: 'Ana', role: 'artist' },
        ],
      },
    });
    expect(creado.status()).toBe(201);
  },
);

// ---------- Cuando ----------

When('abro el formulario de cómic nuevo', async ({ formulario }) => {
  await formulario.abrirNuevo();
});

When(
  'lo lleno con el título {string} y el tag {string}',
  async ({ formulario, escenario }, titulo: string, tag: string) => {
    escenario.titulo = conHora(titulo);
    await formulario.llenarNuevo({
      titulo: escenario.titulo,
      sinopsis: 'Un cómic creado desde la prueba de aceptación del panel.',
      editorial: 'DonDo Pruebas',
      escritores: 'Gon',
      dibujantes: 'Ana',
      estado: 'En publicación',
      tags: [tag],
    });
  },
);

When(
  'escribo {string} como título y {string} como sinopsis',
  async ({ formulario }, titulo: string, sinopsis: string) => {
    // Con un título sin letras no se consulta la API, así que no se espera esa respuesta
    await formulario.titulo.fill(titulo);
    await formulario.sinopsis.fill(sinopsis);
  },
);

When('guardo el cómic', async ({ formulario }) => {
  await formulario.guardar.click();
});

When(
  'lo edito desde {string} y cambio el estado a {string}',
  async ({ page, lista, formulario, escenario }, pantalla: string, estado: string) => {
    await lista.abrir();
    await expect(page).toHaveURL(urlDe(pantalla));
    await lista.buscar(escenario.titulo);
    await lista.editar(escenario.titulo);
    await expect(formulario.titulo).toHaveValue(escenario.titulo);
    await formulario.cambiarEstado(estado);
  },
);

When(
  'pulso {string} en el cómic desde {string}',
  async ({ page, lista, escenario }, boton: string, pantalla: string) => {
    if (!urlDe(pantalla).test(page.url())) await lista.abrir();
    await lista.buscar(escenario.titulo);
    await expect(lista.fila(escenario.titulo).getByRole('button', { name: boton })).toBeVisible();
    await lista.pedirEliminar(escenario.titulo);
  },
);

When('respondo {string}', async ({ lista }, respuesta: string) => {
  await lista.responderConfirmacion(respuesta as 'Sí' | 'No');
});

// ---------- Entonces ----------

Then('veo el aviso {string}', async ({ lista }, texto: string) => {
  await expect(lista.aviso(texto)).toBeVisible();
});

Then('veo el aviso de que el cómic se eliminó', async ({ lista, escenario }) => {
  await expect(lista.aviso(`"${escenario.titulo}" se eliminó correctamente.`)).toBeVisible();
});

Then(
  'el cómic aparece en {string} con el estado {string}',
  async ({ page, lista, escenario }, pantalla: string, estado: string) => {
    await expect(page).toHaveURL(urlDe(pantalla));
    await lista.buscar(escenario.titulo);
    await expect(lista.estadoDe(escenario.titulo)).toHaveText(estado);
  },
);

Then(
  'el campo {string} muestra el error {string}',
  async ({ formulario }, campo: string, error: string) => {
    await expect(formulario.errorDe(campo)).toHaveText(error);
  },
);

Then('sigo en el formulario de cómic nuevo', async ({ page }) => {
  await expect(page).toHaveURL(/\/panel\/comics\/nuevo$/);
});

Then('se pide confirmación con el título del cómic', async ({ lista, escenario }) => {
  await expect(lista.dialogo).toContainText(`¿Deseas eliminar "${escenario.titulo}"?`);
});

Then('el cómic sigue en {string}', async ({ page, lista, escenario }, pantalla: string) => {
  await expect(lista.dialogo).toBeHidden();
  await expect(page).toHaveURL(urlDe(pantalla));
  await expect(lista.fila(escenario.titulo)).toBeVisible();
});

Then('el cómic ya no aparece en {string}', async ({ page, lista }, pantalla: string) => {
  await expect(page).toHaveURL(urlDe(pantalla));
  await expect(lista.sinResultados).toBeVisible();
});
