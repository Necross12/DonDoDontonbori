/*
Cómics con la API local de pruebas. El cómic de ejemplo es "Ben 10: Dynamite", que ya viene en
test/compartido/datos/comics.csv (con sus 4 capítulos).

Datos: datos/crear-comic.csv (una celda vacía significa que ese campo no se envía)
*/
import '../configuracion/env';
import { join } from 'node:path';
import request from 'supertest';
import Comic from '../../../backend/src/models/comic';
import { leerCsv } from '../../compartido/leer-csv';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, loadComics, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();
const BEN_10 = 'ben-10-dynamite';

const casosCrearComic = leerCsv(join(__dirname, 'datos', 'crear-comic.csv'));

/** Arma el cómic con los campos del CSV que traen valor; el resto es fijo y válido. */
function comicDelCsv(fila: Record<string, string>) {
  const campos = Object.fromEntries(
    (['title', 'description', 'cover'] as const)
      .filter((campo) => fila[campo])
      .map((campo) => [campo, fila[campo]]),
  );
  return {
    ...campos,
    publisher: 'DonDo Pruebas',
    status: 'ongoing',
    genres: ['Acción'],
    involved: [{ name: 'gon', role: 'writer' }],
  };
}

beforeAll(startDb, 180_000);
afterAll(stopDb);
beforeEach(loadComics);
afterEach(clearDb);

describe('Como usuario anónimo', () => {
  it('DET-01 acceder a un cómic', async () => {
    const respuesta = await request(app).get(`/comics/${BEN_10}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({ title: 'Ben 10: Dynamite', status: 'completed' });
  });

  it('LEC-06 acceder a un capítulo', async () => {
    const respuesta = await request(app).get(`/comics/${BEN_10}`);
    const capitulo = respuesta.body.chapters.find(
      (candidato: { number: number }) => candidato.number === 1,
    );

    expect(respuesta.status).toBe(200);
    expect(capitulo.pdfUrl).toBe('/comics/ben-10-dynamite/chapters/Ben_10_Dynamite_1.pdf');
  });

  it('DET-05 (incorrecto) acceder a un cómic que no existe', async () => {
    const respuesta = await request(app).get('/comics/no-existe');

    expect(respuesta.status).toBe(404);
  });

  it('(incorrecto) crear un cómic sin iniciar sesión', async () => {
    const respuesta = await request(app).post('/comics').send(comicDelCsv(casosCrearComic[0]!));

    expect(respuesta.status).toBe(401);
  });
});

describe('Como lector', () => {
  it('PAN-11 (incorrecto) acceder a crear un cómic siendo un usuario lector', async () => {
    const lector = await createUser('lector@dondo.test');

    const respuesta = await request(app)
      .post('/comics')
      .set(...bearer(lector))
      .send(comicDelCsv(casosCrearComic[0]!));

    expect(respuesta.status).toBe(403);
    expect(await Comic.exists({ _id: 'comic-de-prueba' })).toBeNull();
  });
});

describe('Como publicador, tratar de hacer un cómic', () => {
  let publicador: TestUser;

  beforeEach(async () => {
    publicador = await createUser('publicador@dondo.test');
  });

  it.each(casosCrearComic)('$caso $descripcion', async (fila) => {
    const respuesta = await request(app)
      .post('/comics')
      .set(...bearer(publicador))
      .send(comicDelCsv(fila));

    expect(respuesta.status).toBe(Number(fila['expected_status']));

    const guardado = await Comic.findById('comic-de-prueba');
    if (respuesta.status === 201) {
      // El publicador que lo sube queda como dueño
      expect(String(guardado?.owner)).toBe(publicador.id);
    } else {
      expect(respuesta.body.success).toBe(false);
      expect(guardado).toBeNull();
    }
  });
});
