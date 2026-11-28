/*
Valores límite al crear un cómic por la API (POST /comics) con la sesión de un publicador.
La app de prueba usa el mismo límite de 1 MB para el cuerpo JSON que backend/src/app.ts.

Datos: datos/comic-limites.csv
  campo y cantidad: caracteres de un texto, número de géneros o bytes de la imagen de portada
  (portada_bytes: la imagen se manda como data URL en base64, igual que el formulario).
*/
import '../configuracion/env';
import { join } from 'node:path';
import request from 'supertest';
import Comic from '../../../backend/src/models/comic';
import { leerCsv } from '../../compartido/leer-csv';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();
const casos = leerCsv(join(__dirname, 'datos', 'comic-limites.csv'));

const comicValido = {
  title: 'Cómic de Prueba',
  description: 'Un cómic hecho solo para las pruebas de integración.',
  publisher: 'DonDo Pruebas',
  cover: '/recursos/portada-default.jpg',
  status: 'ongoing',
  genres: ['Acción'],
  involved: [{ name: 'gon', role: 'writer' }],
};

function comicDelCsv(campo: string, cantidad: number) {
  switch (campo) {
    case 'genres':
      return {
        ...comicValido,
        genres: Array.from({ length: cantidad }, (_, i) => `Género ${i + 1}`),
      };
    case 'portada_bytes': {
      const base64 = Buffer.alloc(cantidad).toString('base64');
      return { ...comicValido, cover: `data:image/jpeg;base64,${base64}` };
    }
    default:
      // El título se arma con letras para que siempre tenga un slug válido
      return { ...comicValido, [campo]: 'a'.repeat(cantidad) };
  }
}

beforeAll(startDb, 180_000);
afterAll(stopDb);
afterEach(clearDb);

describe('Como publicador, crear cómics en los valores límite', () => {
  let publicador: TestUser;

  beforeEach(async () => {
    publicador = await createUser('publicador@dondo.test');
  });

  it.each(casos)('$caso $descripcion → $expected_status', async (fila) => {
    const respuesta = await request(app)
      .post('/comics')
      .set(...bearer(publicador))
      .send(comicDelCsv(fila['campo']!, Number(fila['cantidad'])));

    expect(respuesta.status).toBe(Number(fila['expected_status']));
    if (respuesta.status === 201) {
      expect(respuesta.body.status).toBe('ongoing');
    } else {
      expect(respuesta.body.success).toBe(false);
      expect(await Comic.countDocuments()).toBe(0);
    }
  });

  it('PAN-04 (incorrecto) un título sin letras ni números no genera identificador → 400', async () => {
    const respuesta = await request(app)
      .post('/comics')
      .set(...bearer(publicador))
      .send({ ...comicValido, title: '¿¿¡¡??' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toBe('El título no es válido.');
  });

  it('PAN-01 GET /comics?id= dice si el identificador ya está ocupado (validador del título)', async () => {
    await request(app)
      .post('/comics')
      .set(...bearer(publicador))
      .send(comicValido);

    const ocupado = await request(app).get('/comics').query({ id: 'comic-de-prueba' });
    const libre = await request(app).get('/comics').query({ id: 'otro-comic' });
    const todos = await request(app).get('/comics');

    expect(ocupado.body).toHaveLength(1);
    expect(libre.body).toEqual([]);
    expect(todos.body.map((comic: { id: string }) => comic.id)).toEqual(['comic-de-prueba']);
  });

  it('PAN-09 una portada demasiado grande responde con un mensaje claro', async () => {
    const respuesta = await request(app)
      .post('/comics')
      .set(...bearer(publicador))
      .send(comicDelCsv('portada_bytes', 1_048_576));

    expect(respuesta.status).toBe(413);
    expect(respuesta.body.message).toBe('El contenido enviado es demasiado grande.');
  });
});
