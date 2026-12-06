/*
Administrar un capítulo ya publicado: renombrar/renumerar y editar sus páginas sueltas
(agregar, reemplazar, eliminar y reordenar). La subida a S3 se simula.
*/
import '../configuracion/env';
import type { Request, Response } from 'express';
import request from 'supertest';
import { uploadChapterImages, uploadChapterPdf } from '../../../backend/src/config/multer';
import Comic from '../../../backend/src/models/comic';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const borrados: string[] = [];
jest.mock('../../../backend/src/config/s3', () => ({
  uploadObject: async (key: string) => `https://s3.test/${key}`,
  deleteObject: async (url: string) => {
    borrados.push(url);
  },
}));

const app = buildApp();
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PDF = Buffer.from('%PDF-1.4\n%%EOF\n');

let publicador: TestUser;
let comicId: string;

beforeAll(startDb, 180_000);
afterAll(stopDb);
afterEach(clearDb);

beforeEach(async () => {
  borrados.length = 0;
  publicador = await createUser('publicador@dondo.test');
  const creado = await request(app)
    .post('/comics')
    .set(...bearer(publicador))
    .send({
      title: 'Cómic de Prueba',
      description: 'Un cómic hecho solo para las pruebas de integración.',
      cover: '/comics/comic-de-prueba/cover.jpg',
      publisher: 'DonDo Pruebas',
      status: 'ongoing',
      genres: ['Acción'],
      involved: [],
    });
  comicId = creado.body.id ?? creado.body._id;
});

async function subirImagenes(number: number, paginas: number) {
  let peticion = request(app)
    .post(`/comics/${comicId}/capitulos/imagenes`)
    .set(...bearer(publicador))
    .field('number', String(number))
    .field('title', `Capítulo ${number}`);
  for (let i = 1; i <= paginas; i++)
    peticion = peticion.attach('images', PNG, { filename: `p${i}.png`, contentType: 'image/png' });
  const respuesta = await peticion;
  expect(respuesta.status).toBe(201);
}

async function subirPdf(number: number) {
  const respuesta = await request(app)
    .post(`/comics/${comicId}/capitulos/pdf`)
    .set(...bearer(publicador))
    .field('number', String(number))
    .field('title', `Capítulo ${number}`)
    .attach('pdf', PDF, { filename: 'capitulo.pdf', contentType: 'application/pdf' });
  expect(respuesta.status).toBe(201);
}

async function capitulo(number: number) {
  const comic = await Comic.findById(comicId);
  return comic?.chapters.find((c) => c.number === number);
}

const url = (sufijo: string) => `/comics/${comicId}/capitulos${sufijo}`;

describe('Como publicador, renombrar un capítulo', () => {
  it('cambia título y número', async () => {
    await subirImagenes(1, 1);
    const respuesta = await request(app)
      .patch(url('/1'))
      .set(...bearer(publicador))
      .send({ title: 'Nuevo título', number: 5 });

    expect(respuesta.status).toBe(200);
    expect(await capitulo(5)).toMatchObject({ title: 'Nuevo título' });
    expect(await capitulo(1)).toBeUndefined();
  });

  it('(incorrecto) rechaza un número que ya usa otro capítulo', async () => {
    await subirImagenes(1, 1);
    await subirPdf(2);
    const respuesta = await request(app)
      .patch(url('/1'))
      .set(...bearer(publicador))
      .send({ number: 2 });

    expect(respuesta.status).toBe(409);
  });

  it('(incorrecto) rechaza un capítulo que no existe', async () => {
    const respuesta = await request(app)
      .patch(url('/9'))
      .set(...bearer(publicador))
      .send({ title: 'X' });

    expect(respuesta.status).toBe(404);
  });

  it('(incorrecto) rechaza un cuerpo sin cambios', async () => {
    await subirImagenes(1, 1);
    const respuesta = await request(app)
      .patch(url('/1'))
      .set(...bearer(publicador))
      .send({});

    expect(respuesta.status).toBe(400);
  });

  it('(incorrecto) otro publicador no puede renombrar', async () => {
    await subirImagenes(1, 1);
    const otro = await createUser('publicador2@dondo.test');
    const respuesta = await request(app)
      .patch(url('/1'))
      .set(...bearer(otro))
      .send({ title: 'X' });

    expect(respuesta.status).toBe(403);
  });

  it('un capítulo nuevo con el número liberado no comparte archivos con el renumerado', async () => {
    await subirImagenes(1, 1);
    await request(app)
      .patch(url('/1'))
      .set(...bearer(publicador))
      .send({ number: 2 });
    await subirImagenes(1, 1);

    const renumerado = await capitulo(2);
    const nuevo = await capitulo(1);
    expect(nuevo?.imageUrls?.[0]).not.toBe(renumerado?.imageUrls?.[0]);
  });
});

describe('Como publicador, administrar páginas de un capítulo de imágenes', () => {
  it('agrega páginas al final y actualiza el peso', async () => {
    await subirImagenes(1, 2);
    const respuesta = await request(app)
      .post(url('/1/paginas'))
      .set(...bearer(publicador))
      .attach('images', PNG, { filename: 'extra.png', contentType: 'image/png' });

    expect(respuesta.status).toBe(200);
    const cap = await capitulo(1);
    expect(cap?.imageUrls).toHaveLength(3);
    expect(cap?.imageSizes).toHaveLength(3);
    expect(cap?.size).toBe(PNG.length * 3);
  });

  it('(incorrecto) agregar páginas sin imágenes', async () => {
    await subirImagenes(1, 1);
    const respuesta = await request(app)
      .post(url('/1/paginas'))
      .set(...bearer(publicador));

    expect(respuesta.status).toBe(400);
  });

  it('(incorrecto) un capítulo PDF no tiene páginas sueltas', async () => {
    await subirPdf(1);
    const respuesta = await request(app)
      .post(url('/1/paginas'))
      .set(...bearer(publicador))
      .attach('images', PNG, { filename: 'extra.png', contentType: 'image/png' });

    expect(respuesta.status).toBe(400);
  });

  it('(incorrecto) rechaza superar los 110 MB del capítulo', async () => {
    await subirImagenes(1, 1);
    await Comic.updateOne(
      { _id: comicId, 'chapters.number': 1 },
      { $set: { 'chapters.$.imageSizes': [110_000_000], 'chapters.$.size': 110_000_000 } },
    );
    const respuesta = await request(app)
      .post(url('/1/paginas'))
      .set(...bearer(publicador))
      .attach('images', PNG, { filename: 'extra.png', contentType: 'image/png' });

    expect(respuesta.status).toBe(413);
  });

  it('en capítulos sin pesos por página suma sobre el peso aproximado', async () => {
    await subirImagenes(1, 1);
    await Comic.updateOne(
      { _id: comicId, 'chapters.number': 1 },
      { $unset: { 'chapters.$.imageSizes': '' }, $set: { 'chapters.$.size': 100 } },
    );
    await request(app)
      .post(url('/1/paginas'))
      .set(...bearer(publicador))
      .attach('images', PNG, { filename: 'extra.png', contentType: 'image/png' });

    const cap = await capitulo(1);
    expect(cap?.imageUrls).toHaveLength(2);
    expect(cap?.size).toBe(100 + PNG.length);
  });

  it('reemplaza una página y borra el archivo anterior', async () => {
    await subirImagenes(1, 2);
    const anterior = (await capitulo(1))?.imageUrls?.[1];
    const respuesta = await request(app)
      .put(url('/1/paginas/1'))
      .set(...bearer(publicador))
      .attach('image', PNG, { filename: 'nueva.png', contentType: 'image/png' });

    expect(respuesta.status).toBe(200);
    const cap = await capitulo(1);
    expect(cap?.imageUrls?.[1]).not.toBe(anterior);
    expect(borrados).toContain(anterior);
  });

  it('(incorrecto) reemplazar una página fuera de rango', async () => {
    await subirImagenes(1, 1);
    const respuesta = await request(app)
      .put(url('/1/paginas/7'))
      .set(...bearer(publicador))
      .attach('image', PNG, { filename: 'nueva.png', contentType: 'image/png' });

    expect(respuesta.status).toBe(404);
  });

  it('(incorrecto) reemplazar sin imagen', async () => {
    await subirImagenes(1, 1);
    const respuesta = await request(app)
      .put(url('/1/paginas/0'))
      .set(...bearer(publicador));

    expect(respuesta.status).toBe(400);
  });

  it('elimina una página', async () => {
    await subirImagenes(1, 3);
    const respuesta = await request(app)
      .delete(url('/1/paginas/0'))
      .set(...bearer(publicador));

    expect(respuesta.status).toBe(200);
    const cap = await capitulo(1);
    expect(cap?.imageUrls).toHaveLength(2);
    expect(cap?.size).toBe(PNG.length * 2);
    expect(borrados).toHaveLength(1);
  });

  it('(incorrecto) no deja un capítulo sin páginas', async () => {
    await subirImagenes(1, 1);
    const respuesta = await request(app)
      .delete(url('/1/paginas/0'))
      .set(...bearer(publicador));

    expect(respuesta.status).toBe(400);
  });

  it('(incorrecto) capítulo inexistente', async () => {
    const respuesta = await request(app)
      .delete(url('/4/paginas/0'))
      .set(...bearer(publicador));

    expect(respuesta.status).toBe(404);
  });

  it('reordena las páginas', async () => {
    await subirImagenes(1, 3);
    const antes = (await capitulo(1))?.imageUrls ?? [];
    const respuesta = await request(app)
      .patch(url('/1/paginas/orden'))
      .set(...bearer(publicador))
      .send({ order: [2, 0, 1] });

    expect(respuesta.status).toBe(200);
    expect((await capitulo(1))?.imageUrls).toEqual([antes[2], antes[0], antes[1]]);
  });

  it('reordena páginas de un capítulo sin pesos por página sin perder su peso', async () => {
    await subirImagenes(1, 2);
    await Comic.updateOne(
      { _id: comicId, 'chapters.number': 1 },
      { $unset: { 'chapters.$.imageSizes': '' }, $set: { 'chapters.$.size': 50 } },
    );
    await request(app)
      .patch(url('/1/paginas/orden'))
      .set(...bearer(publicador))
      .send({ order: [1, 0] });

    expect((await capitulo(1))?.size).toBe(50);
  });

  it('(incorrecto) el orden debe incluir todas las páginas', async () => {
    await subirImagenes(1, 3);
    const respuesta = await request(app)
      .patch(url('/1/paginas/orden'))
      .set(...bearer(publicador))
      .send({ order: [0, 0, 1] });

    expect(respuesta.status).toBe(400);
  });
});

describe('Límite del cuerpo de la subida', () => {
  it.each([
    ['imágenes', uploadChapterImages],
    ['PDF', uploadChapterPdf],
  ])(
    '(incorrecto) %s: 413 antes de leer un cuerpo que declara más de 110 MB',
    (_tipo, middleware) => {
      const next = jest.fn();
      const req = { headers: { 'content-length': String(200_000_000) } } as unknown as Request;

      middleware(req, {} as Response, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 413 }));
    },
  );
});
