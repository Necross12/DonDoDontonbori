/*
Tags (/tags): solo un admin los crea, renombra y elimina. Al renombrar o eliminar un tag, los
cómics que lo usaban en "genres" se actualizan (los cómics guardan el nombre, no el id).

Datos: datos/tag-limites.csv (TAG-02, una celda vacía es un nombre vacío)
*/
import '../configuracion/env';
import { join } from 'node:path';
import request from 'supertest';
import Comic from '../../../backend/src/models/comic';
import Tag from '../../../backend/src/models/tag';
import { leerCsv } from '../../compartido/leer-csv';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, loadComics, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();
const casosDeLimite = leerCsv(join(__dirname, 'datos', 'tag-limites.csv'));
// Absolute Batman (test/compartido/datos/comics.csv) tiene los géneros Superhéroes, Acción y Crimen
const BATMAN = 'absolute-batman';

const crearTag = (usuario: TestUser | null, name: unknown) => {
  const peticion = request(app).post('/tags');
  if (usuario) peticion.set(...bearer(usuario));
  return peticion.send({ name });
};

const generosDe = async (id: string) => (await Comic.findById(id))?.genres;

beforeAll(startDb, 180_000);
afterAll(stopDb);
beforeEach(loadComics);
afterEach(clearDb);

describe('Como admin', () => {
  let admin: TestUser;

  beforeEach(async () => {
    admin = await createUser('admin@dondo.test');
  });

  it('TAG-01 crear, renombrar y eliminar un tag → 201, 200, 200', async () => {
    const creado = await crearTag(admin, 'Misterio');
    expect(creado.status).toBe(201);
    expect(creado.body).toEqual({ id: expect.any(String), name: 'Misterio' });

    const renombrado = await request(app)
      .patch(`/tags/${creado.body.id}`)
      .set(...bearer(admin))
      .send({ name: 'Suspenso' });
    expect(renombrado.status).toBe(200);
    expect(renombrado.body.name).toBe('Suspenso');

    const eliminado = await request(app)
      .delete(`/tags/${creado.body.id}`)
      .set(...bearer(admin));
    expect(eliminado.status).toBe(200);
    expect(await Tag.countDocuments()).toBe(0);
  });

  it('TAG-01 la lista de tags sale en orden alfabético y sin sesión', async () => {
    await Tag.create([{ name: 'Drama' }, { name: 'Acción' }, { name: 'Crimen' }]);

    const respuesta = await request(app).get('/tags');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.map((tag: { name: string }) => tag.name)).toEqual([
      'Acción',
      'Crimen',
      'Drama',
    ]);
  });

  it('TAG-01 al renombrar un tag, los cómics que lo usaban se actualizan', async () => {
    const tag = await Tag.create({ name: 'Crimen' });

    await request(app)
      .patch(`/tags/${tag.id}`)
      .set(...bearer(admin))
      .send({ name: 'Policiaco' });

    expect(await generosDe(BATMAN)).toEqual(['Superhéroes', 'Acción', 'Policiaco']);
  });

  it('TAG-01 al eliminar un tag, se quita de los cómics que lo usaban', async () => {
    const tag = await Tag.create({ name: 'Crimen' });

    await request(app)
      .delete(`/tags/${tag.id}`)
      .set(...bearer(admin));

    expect(await generosDe(BATMAN)).toEqual(['Superhéroes', 'Acción']);
  });

  it.each(['Acción', 'acción', 'ACCION'])(
    'PAN-03 (incorrecto) crear un tag que ya existe como "%s" → 409 con mensaje',
    async (nombre) => {
      await Tag.create({ name: 'Acción' });

      const respuesta = await crearTag(admin, nombre);

      expect(respuesta.status).toBe(409);
      expect(respuesta.body).toEqual({
        success: false,
        message: 'Ya existe un registro con esos datos.',
      });
      expect(await Tag.countDocuments()).toBe(1);
    },
  );

  it('PAN-03 (incorrecto) renombrar un tag con el nombre de otro → 409 y no cambia', async () => {
    await Tag.create({ name: 'Acción' });
    const drama = await Tag.create({ name: 'Drama' });

    const respuesta = await request(app)
      .patch(`/tags/${drama.id}`)
      .set(...bearer(admin))
      .send({ name: 'Acción' });

    expect(respuesta.status).toBe(409);
    expect((await Tag.findById(drama.id))?.name).toBe('Drama');
  });

  it.each(casosDeLimite)('$caso $descripcion → $expected_status', async (fila) => {
    const respuesta = await crearTag(admin, fila['name']);

    expect(respuesta.status).toBe(Number(fila['expected_status']));
    expect(await Tag.countDocuments()).toBe(respuesta.status === 201 ? 1 : 0);
  });

  it('(incorrecto) el nombre debe ser texto, no un objeto → 400', async () => {
    expect((await crearTag(admin, { $ne: null })).status).toBe(400);
  });

  it.each(['patch', 'delete'] as const)(
    '(incorrecto) %s de un tag que no existe → 404',
    async (metodo) => {
      const respuesta = await request(app)
        [metodo]('/tags/65a000000000000000000000')
        .set(...bearer(admin))
        .send({ name: 'Otro' });

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.message).toBe('Tag no encontrado.');
    },
  );

  it('(incorrecto) un id que no es de MongoDB → 400', async () => {
    const respuesta = await request(app)
      .delete('/tags/no-es-un-id')
      .set(...bearer(admin));

    expect(respuesta.status).toBe(400);
  });
});

describe('Sin ser admin', () => {
  it.each(['publicador@dondo.test', 'lector@dondo.test'])(
    'TAG-03 (incorrecto) %s intenta crear un tag → 403',
    async (correo) => {
      const usuario = await createUser(correo);

      expect((await crearTag(usuario, 'Misterio')).status).toBe(403);
      expect(await Tag.countDocuments()).toBe(0);
    },
  );

  it('TAG-03 (incorrecto) un publicador intenta renombrar o eliminar un tag → 403', async () => {
    const publicador = await createUser('publicador@dondo.test');
    const tag = await Tag.create({ name: 'Acción' });

    const renombrar = await request(app)
      .patch(`/tags/${tag.id}`)
      .set(...bearer(publicador))
      .send({ name: 'Otro' });
    const eliminar = await request(app)
      .delete(`/tags/${tag.id}`)
      .set(...bearer(publicador));

    expect(renombrar.status).toBe(403);
    expect(eliminar.status).toBe(403);
    expect((await Tag.findById(tag.id))?.name).toBe('Acción');
  });

  it('(incorrecto) crear un tag sin iniciar sesión → 401', async () => {
    expect((await crearTag(null, 'Misterio')).status).toBe(401);
  });
});
