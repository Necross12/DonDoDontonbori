/*
Editar (PATCH /comics/:id), cambiar el estado y eliminar (DELETE /comics/:id) un cómic según
quién lo pide: el dueño, otro publicador, un lector, un admin o alguien sin sesión.

Cada prueba empieza con un cómic nuevo creado por "publicador@dondo.test" con POST /comics,
así que nace con estado "ongoing" y con él como dueño.

Diagrama de transición de estados: test/milestones/M3/casos/m4-panel.md (EST-01 y EST-02).
*/
import '../configuracion/env';
import request from 'supertest';
import Comic from '../../../backend/src/models/comic';
import Favorite from '../../../backend/src/models/favorite';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();
const ID = 'comic-de-prueba';

const comicNuevo = {
  title: 'Cómic de Prueba',
  description: 'Un cómic hecho solo para las pruebas de integración.',
  publisher: 'DonDo Pruebas',
  cover: '/recursos/portada-default.jpg',
  status: 'ongoing',
  genres: ['Acción'],
  involved: [{ name: 'gon', role: 'writer' }],
};

let dueno: TestUser;
let otroPublicador: TestUser;
let lector: TestUser;
let admin: TestUser;

const editar = (usuario: TestUser | null, cambios: object, id = ID) => {
  const peticion = request(app).patch(`/comics/${id}`);
  if (usuario) peticion.set(...bearer(usuario));
  return peticion.send(cambios);
};

const eliminar = (usuario: TestUser | null, id = ID) => {
  const peticion = request(app).delete(`/comics/${id}`);
  if (usuario) peticion.set(...bearer(usuario));
  return peticion;
};

const estadoGuardado = async () => (await Comic.findById(ID))?.status;

beforeAll(startDb, 180_000);
afterAll(stopDb);

beforeEach(async () => {
  [dueno, otroPublicador, lector, admin] = await Promise.all([
    createUser('publicador@dondo.test'),
    createUser('publicador2@dondo.test'),
    createUser('lector@dondo.test'),
    createUser('admin@dondo.test'),
  ]);
  const creado = await request(app)
    .post('/comics')
    .set(...bearer(dueno))
    .send(comicNuevo);
  expect(creado.status).toBe(201);
});

afterEach(clearDb);

describe('Editar un cómic (PATCH /comics/:id)', () => {
  it('PAN-01 el cómic recién creado tiene estado "ongoing" y al publicador como dueño', async () => {
    const respuesta = await request(app).get(`/comics/${ID}`);

    expect(respuesta.body).toMatchObject({ status: 'ongoing', ownerId: dueno.id });
  });

  it('el dueño edita su cómic', async () => {
    const respuesta = await editar(dueno, { title: 'Cómic de Prueba editado' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.title).toBe('Cómic de Prueba editado');
    // El id (slug) no cambia aunque cambie el título
    expect(respuesta.body.id).toBe(ID);
  });

  it('PAN-02 (incorrecto) otro publicador edita un cómic que no es suyo → 403', async () => {
    const respuesta = await editar(otroPublicador, { title: 'Cambio que no debería guardarse' });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body.message).toBe('No tienes permiso para realizar esta acción.');
    expect((await Comic.findById(ID))?.title).toBe('Cómic de Prueba');
  });

  it('un admin edita el cómic de cualquier publicador', async () => {
    const respuesta = await editar(admin, { publisher: 'Editorial del admin' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.publisher).toBe('Editorial del admin');
    // El dueño sigue siendo el publicador
    expect(respuesta.body.ownerId).toBe(dueno.id);
  });

  it('(incorrecto) un lector edita un cómic → 403', async () => {
    expect((await editar(lector, { title: 'Otro título' })).status).toBe(403);
  });

  it('(incorrecto) editar sin iniciar sesión → 401', async () => {
    expect((await editar(null, { title: 'Otro título' })).status).toBe(401);
  });

  it('PAN-04 (incorrecto) el dueño deja el título en 2 caracteres → 400', async () => {
    const respuesta = await editar(dueno, { title: 'ab' });

    expect(respuesta.status).toBe(400);
    expect((await Comic.findById(ID))?.title).toBe('Cómic de Prueba');
  });

  it('(incorrecto) editar un cómic que no existe → 404', async () => {
    expect((await editar(admin, { title: 'Otro título' }, 'no-existe')).status).toBe(404);
  });
});

describe('Estado de publicación (EST)', () => {
  it('EST-01 ongoing → paused → ongoing → completed, y cada consulta muestra el estado nuevo', async () => {
    for (const status of ['paused', 'ongoing', 'completed']) {
      const respuesta = await editar(dueno, { status });

      expect(respuesta.status).toBe(200);
      expect((await request(app).get(`/comics/${ID}`)).body.status).toBe(status);
    }
  });

  // Todas las transiciones entre los tres estados: el backend hoy no restringe ninguna
  it.each([
    ['ongoing', 'paused'],
    ['ongoing', 'completed'],
    ['paused', 'ongoing'],
    ['paused', 'completed'],
    ['completed', 'ongoing'],
    ['completed', 'paused'],
  ])('EST-01 de %s a %s → 200', async (desde, hacia) => {
    await Comic.updateOne({ _id: ID }, { status: desde });

    expect((await editar(dueno, { status: hacia })).status).toBe(200);
    expect(await estadoGuardado()).toBe(hacia);
  });

  it.each(['deleted', 'published', ''])(
    'EST-02 (incorrecto) un estado fuera del catálogo ("%s") → 400 y no cambia',
    async (status) => {
      const respuesta = await editar(dueno, { status });

      expect(respuesta.status).toBe(400);
      expect(await estadoGuardado()).toBe('ongoing');
    },
  );

  it('EST-02 (incorrecto) otro publicador no puede cambiar el estado → 403 y no cambia', async () => {
    expect((await editar(otroPublicador, { status: 'completed' })).status).toBe(403);
    expect(await estadoGuardado()).toBe('ongoing');
  });
});

describe('Eliminar un cómic (DELETE /comics/:id)', () => {
  it('RET-01 un admin elimina el cómic y también los favoritos que lo apuntaban', async () => {
    await Favorite.create({ userId: lector.id, comicId: ID });

    const respuesta = await eliminar(admin);

    expect(respuesta.status).toBe(200);
    expect((await request(app).get(`/comics/${ID}`)).status).toBe(404);
    expect(await Favorite.countDocuments({ comicId: ID })).toBe(0);
  });

  it('RET-02 (incorrecto) el publicador, aunque sea el dueño, no puede eliminar → 403', async () => {
    const respuesta = await eliminar(dueno);

    expect(respuesta.status).toBe(403);
    expect(await Comic.exists({ _id: ID })).not.toBeNull();
  });

  it('(incorrecto) eliminar sin iniciar sesión → 401', async () => {
    expect((await eliminar(null)).status).toBe(401);
  });

  it('(incorrecto) eliminar un cómic que no existe → 404', async () => {
    expect((await eliminar(admin, 'no-existe')).status).toBe(404);
  });
});
