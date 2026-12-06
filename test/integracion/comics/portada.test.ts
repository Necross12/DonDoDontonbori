/*
Portadas subidas desde el panel (data URL en base64). La API ya no las manda dentro del JSON:
publica GET /comics/:id/portada, que devuelve la imagen binaria con caché larga.
Optimización de la Entrega 5: /comics pasó de ~440 kB a unos pocos kB en producción.
*/
import '../configuracion/env';
import request from 'supertest';
import Comic from '../../../backend/src/models/comic';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();
const ID = 'comic-con-portada';
const IMAGEN = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const PORTADA_BASE64 = `data:image/jpeg;base64,${IMAGEN.toString('base64')}`;
const RUTA_PORTADA = new RegExp(String.raw`^/comics/${ID}/portada\?v=\d+$`);

const comicConPortada = {
  title: 'Cómic con portada',
  description: 'Un cómic con la portada en base64, como la sube el formulario.',
  publisher: 'DonDo Pruebas',
  cover: PORTADA_BASE64,
  status: 'ongoing',
  genres: ['Acción'],
  involved: [{ name: 'gon', role: 'writer' }],
};

let publicador: TestUser;

beforeAll(startDb, 180_000);
afterAll(stopDb);

beforeEach(async () => {
  publicador = await createUser('publicador@dondo.test');
  const creado = await request(app)
    .post('/comics')
    .set(...bearer(publicador))
    .send(comicConPortada);
  expect(creado.status).toBe(201);
});

afterEach(clearDb);

describe('El JSON de los cómics no incluye la portada en base64', () => {
  it('POR-01 la lista trae la ruta de la portada en lugar de la imagen', async () => {
    const respuesta = await request(app).get('/comics');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body[0].cover).toMatch(RUTA_PORTADA);
    expect(JSON.stringify(respuesta.body)).not.toContain('data:image');
  });

  it('POR-02 el detalle también trae la ruta', async () => {
    const detalle = await request(app).get(`/comics/${ID}`);

    expect(detalle.body.cover).toMatch(RUTA_PORTADA);
  });

  it('POR-03 una portada que ya es URL se devuelve tal cual', async () => {
    await Comic.updateOne({ _id: ID }, { cover: '/recursos/portada-default.jpg' });

    const detalle = await request(app).get(`/comics/${ID}`);

    expect(detalle.body.cover).toBe('/recursos/portada-default.jpg');
  });
});

describe('GET /comics/:id/portada', () => {
  it('POR-04 devuelve la imagen binaria con su tipo, caché larga y uso entre dominios', async () => {
    const respuesta = await request(app).get(`/comics/${ID}/portada`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.headers['content-type']).toBe('image/jpeg');
    expect(respuesta.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(respuesta.headers['cross-origin-resource-policy']).toBe('cross-origin');
    expect(Buffer.compare(respuesta.body as Buffer, IMAGEN)).toBe(0);
  });

  it('POR-05 (incorrecto) un cómic que no existe → 404', async () => {
    const respuesta = await request(app).get('/comics/no-existe/portada');

    expect(respuesta.status).toBe(404);
  });

  it('POR-06 (incorrecto) una portada que es URL no se redirige (evita una redirección abierta) → 404', async () => {
    await Comic.updateOne({ _id: ID }, { cover: 'https://ejemplo.test/portada.jpg' });

    const respuesta = await request(app).get(`/comics/${ID}/portada`);

    expect(respuesta.status).toBe(404);
    expect(respuesta.headers['location']).toBeUndefined();
  });

  it('POR-07 (incorrecto) una data URL que no es imagen (HTML o SVG) no se sirve → 404', async () => {
    for (const cover of [
      `data:text/html;base64,${Buffer.from('<script>alert(1)</script>').toString('base64')}`,
      `data:image/svg+xml;base64,${Buffer.from('<svg onload="alert(1)"/>').toString('base64')}`,
    ]) {
      await Comic.updateOne({ _id: ID }, { cover });

      const respuesta = await request(app).get(`/comics/${ID}/portada`);

      expect(respuesta.status).toBe(404);
    }
  });
});

describe('Editar sin cambiar la portada', () => {
  it('POR-08 el formulario reenvía la URL de la portada y la imagen guardada no se pierde', async () => {
    const detalle = await request(app).get(`/comics/${ID}`);
    const urlAbsoluta = `https://api.ejemplo.test${String(detalle.body.cover)}`;

    const respuesta = await request(app)
      .patch(`/comics/${ID}`)
      .set(...bearer(publicador))
      .send({ cover: urlAbsoluta, publisher: 'Otra editorial' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.publisher).toBe('Otra editorial');
    expect((await Comic.findById(ID))?.cover).toBe(PORTADA_BASE64);
  });

  it('POR-09 una portada nueva sí reemplaza a la anterior', async () => {
    const respuesta = await request(app)
      .patch(`/comics/${ID}`)
      .set(...bearer(publicador))
      .send({ cover: '/recursos/portada-default.jpg' });

    expect(respuesta.status).toBe(200);
    expect((await Comic.findById(ID))?.cover).toBe('/recursos/portada-default.jpg');
  });
});
