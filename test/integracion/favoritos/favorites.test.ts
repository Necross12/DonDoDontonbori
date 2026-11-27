import '../configuracion/env';
import request from 'supertest';
import mongoose from 'mongoose';
import User from '../../../backend/src/models/user';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, loadComics, signToken, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();

const listIds = async (user: TestUser): Promise<string[]> => {
  const response = await request(app)
    .get('/favorites')
    .set(...bearer(user));
  expect(response.status).toBe(200);
  return (response.body as { comicId: string }[]).map((favorite) => favorite.comicId);
};

const add = (user: TestUser, comicId: string) =>
  request(app)
    .post(`/favorites/${comicId}`)
    .set(...bearer(user));

const remove = (user: TestUser, comicId: string) =>
  request(app)
    .delete(`/favorites/${comicId}`)
    .set(...bearer(user));

describe('API de favoritos (RF-07, RNF-06)', () => {
  let reader: TestUser;

  beforeAll(startDb, 180_000);
  afterAll(stopDb);

  beforeEach(async () => {
    await loadComics();
    reader = await createUser('lector@dondo.test');
  });
  afterEach(clearDb);

  describe('sin una sesión válida', () => {
    it.each([
      ['get', '/favorites'],
      ['post', '/favorites/initial-d'],
      ['delete', '/favorites/initial-d'],
    ] as const)('FAV-06 %s %s sin token responde 401', async (method, url) => {
      const response = await request(app)[method](url);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ success: false, message: 'Necesitas iniciar sesión.' });
    });

    it('FAV-06 con un token alterado responde 401', async () => {
      const response = await request(app).get('/favorites').set('Authorization', 'Bearer x.y.z');

      expect(response.status).toBe(401);
    });

    it('FAV-06 una cuenta suspendida responde 401', async () => {
      const banned = await createUser('suspendido@dondo.test');

      const response = await request(app)
        .get('/favorites')
        .set(...bearer(banned));

      expect(response.status).toBe(401);
    });
  });

  describe('con sesión', () => {
    it.each(['lector@dondo.test', 'publicador@dondo.test', 'admin@dondo.test'])(
      'FAV-01 %s puede agregar un cómic y verlo en su lista',
      async (email) => {
        const user = email === 'lector@dondo.test' ? reader : await createUser(email);

        const response = await add(user, 'absolute-batman');

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ comicId: 'absolute-batman' });
        expect(await listIds(user)).toEqual(['absolute-batman']);
      },
    );

    it('FAV-03 agregar el mismo cómic dos veces deja una sola entrada', async () => {
      await add(reader, 'ben-10-dynamite');

      const response = await add(reader, 'ben-10-dynamite');

      expect(response.status).toBe(200);
      expect(await listIds(reader)).toEqual(['ben-10-dynamite']);
    });

    it('FAV-04 los favoritos siguen ahí al cerrar y abrir sesión', async () => {
      await add(reader, 'initial-d');
      await User.findByIdAndUpdate(reader.id, { tokenVersion: 1 });

      const newSession = { id: reader.id, token: signToken(reader.id, 1) };

      expect(await listIds(newSession)).toEqual(['initial-d']);
    });

    it('FAV-05 sin favoritos la lista está vacía y vuelve a estarlo al quitar el único', async () => {
      expect(await listIds(reader)).toEqual([]);
      await add(reader, 'initial-d');

      await remove(reader, 'initial-d');

      expect(await listIds(reader)).toEqual([]);
    });

    it('FAV-07 quitar un favorito conserva los demás', async () => {
      await add(reader, 'initial-d');
      await add(reader, 'absolute-batman');

      const response = await remove(reader, 'initial-d');

      expect(response.status).toBe(200);
      expect(await listIds(reader)).toEqual(['absolute-batman']);
    });

    it('FAV-08 quitar un cómic que no es favorito no da error ni cambia la lista', async () => {
      await add(reader, 'initial-d');

      const response = await remove(reader, 'absolute-batman');

      expect(response.status).toBe(200);
      expect(await listIds(reader)).toEqual(['initial-d']);
    });

    it('FAV-09 agregar un cómic que no existe responde 404 y no guarda nada', async () => {
      const response = await add(reader, 'no-existe');

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Cómic no encontrado.');
      expect(await listIds(reader)).toEqual([]);
    });

    it('RNF-06 cada usuario solo ve y quita sus propios favoritos', async () => {
      const other = await createUser('publicador@dondo.test');
      await add(reader, 'initial-d');

      await remove(other, 'initial-d');

      expect(await listIds(other)).toEqual([]);
      expect(await listIds(reader)).toEqual(['initial-d']);
    });
  });

  describe('limpieza al borrar', () => {
    it('al eliminar un cómic desaparece de los favoritos', async () => {
      const admin = await createUser('admin@dondo.test');
      await add(reader, 'initial-d');
      await add(reader, 'absolute-batman');

      await request(app)
        .delete('/comics/initial-d')
        .set(...bearer(admin));

      expect(await listIds(reader)).toEqual(['absolute-batman']);
    });

    it('al eliminar un usuario se borran sus favoritos', async () => {
      const admin = await createUser('admin@dondo.test');
      await add(reader, 'initial-d');
      const favorites = mongoose.connection.collection('favorites');
      expect(await favorites.countDocuments()).toBe(1);

      await request(app)
        .delete(`/users/${reader.id}`)
        .set(...bearer(admin));

      expect(await favorites.countDocuments()).toBe(0);
    });
  });
});
