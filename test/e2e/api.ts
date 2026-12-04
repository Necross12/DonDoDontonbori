import { expect, type APIRequestContext } from '@playwright/test';
import { env, tokenDe, type Rol } from './entorno';

const auth = (rol: Rol) => ({ Authorization: `Bearer ${tokenDe(rol)}` });

/** Crea un cómic directamente por la API como `rol` (queda como su dueño). */
export async function crearComicApi(
  request: APIRequestContext,
  rol: Rol,
  titulo: string,
): Promise<string> {
  const respuesta = await request.post(`${env.apiUrl}/comics`, {
    headers: auth(rol),
    data: {
      title: titulo,
      description: 'Cómic creado por una prueba e2e; se elimina al terminar.',
      publisher: 'DonDo e2e',
      cover: '/recursos/portada-default.jpg',
      status: 'ongoing',
      genres: ['Acción'],
      involved: [
        { name: 'Gon', role: 'writer' },
        { name: 'Ana', role: 'artist' },
      ],
    },
  });
  expect(respuesta.status(), await respuesta.text()).toBe(201);
  return ((await respuesta.json()) as { id: string }).id;
}

/** Limpieza: borra (como admin) todo cómic con ese título exacto. No falla si ya no existe. */
export async function borrarComicPorTitulo(
  request: APIRequestContext,
  titulo: string,
): Promise<void> {
  const lista = await request.get(`${env.apiUrl}/comics`);
  if (!lista.ok()) return;
  const comics = (await lista.json()) as { id: string; title: string }[];
  for (const comic of comics.filter((c) => c.title === titulo)) {
    await request.delete(`${env.apiUrl}/comics/${encodeURIComponent(comic.id)}`, {
      headers: auth('admin'),
    });
  }
}
