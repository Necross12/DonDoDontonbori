/* Flujo 1: CRUD completo contra la API real.
   Login por la interfaz → crear → verlo en la lista → editar → eliminar con confirmación. */
import { expect, test } from '@playwright/test';
import { ComicFormPage } from '../aceptacion/paginas/comic-form-page';
import { ComicListPage } from '../aceptacion/paginas/comic-list-page';
import { LoginPage } from '../aceptacion/paginas/login-page';
import { borrarComicPorTitulo } from './api';
import { cuenta, tituloUnico } from './entorno';

test.use({ storageState: { cookies: [], origins: [] } }); // sin sesión: el login es por la interfaz

test('CRUD de cómics: crear, listar, editar y eliminar con confirmación', async ({
  page,
  request,
}) => {
  const titulo = tituloUnico('E2E CRUD');
  const admin = cuenta('admin');
  const login = new LoginPage(page);
  const formulario = new ComicFormPage(page);
  const lista = new ComicListPage(page);

  try {
    // Login por la interfaz (el panel y el borrado requieren admin)
    await login.abrir();
    await login.entrar(admin.email, admin.password);
    await expect(page).toHaveURL(/\/panel$/);
    await expect(login.salir).toBeVisible();

    // Crear
    await formulario.abrirNuevo();
    await formulario.llenarNuevo({
      titulo,
      sinopsis: 'Un cómic creado desde la prueba e2e del flujo CRUD.',
      editorial: 'DonDo e2e',
      escritores: 'Gon',
      dibujantes: 'Ana',
      estado: 'En publicación',
      tags: [],
    });
    await page.getByRole('group', { name: 'Tags' }).getByRole('checkbox').first().check();
    await formulario.guardar.click();

    // Verlo en la lista
    await expect(page).toHaveURL(/\/panel\/comics$/);
    await lista.buscar(titulo);
    await expect(lista.fila(titulo)).toBeVisible();
    await expect(lista.estadoDe(titulo)).toHaveText('En publicación');

    // Editar
    await lista.editar(titulo);
    await expect(formulario.titulo).toHaveValue(titulo);
    await formulario.cambiarEstado('En pausa');
    await formulario.guardar.click();
    await expect(page).toHaveURL(/\/panel\/comics$/);
    await lista.buscar(titulo);
    await expect(lista.estadoDe(titulo)).toHaveText('En pausa');

    // Eliminar: primero se cancela y sigue ahí; después se confirma
    await lista.pedirEliminar(titulo);
    await expect(lista.dialogo).toBeVisible();
    await lista.responderConfirmacion('No');
    await expect(lista.fila(titulo)).toBeVisible();

    await lista.pedirEliminar(titulo);
    await lista.responderConfirmacion('Sí');
    await expect(lista.aviso(`"${titulo}" se eliminó correctamente.`)).toBeVisible();
    await expect(lista.fila(titulo)).toHaveCount(0);
  } finally {
    await borrarComicPorTitulo(request, titulo); // limpieza aunque la prueba falle a medias
  }
});
