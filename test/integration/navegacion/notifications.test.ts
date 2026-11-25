import '../helpers/env';
import request from 'supertest';
import Comic from '../../../backend/src/models/comic';
import Favorite from '../../../backend/src/models/favorite';
import Notification from '../../../backend/src/models/notification';
import { bearer, createUser, loadComics, type TestUser } from '../helpers/data';
import { clearDb, startDb, stopDb } from '../helpers/db';
import { startRealApp, type RealApp } from '../helpers/realApp';

// La base en memoria la abre startDb()
jest.mock('../../../backend/src/dataBase/mongodb', () => ({ connectDB: async () => undefined }));
// Sin S3 real: solo se necesita la URL que regresaría
jest.mock('../../../backend/src/config/s3', () => ({
  uploadObject: async (key: string) => `https://s3.test/${key}`,
  deleteObject: async () => undefined,
}));

const COMIC = 'absolute-batman';

let app: RealApp;

const publishChapter = (user: TestUser) =>
  request(app.url)
    .post(`/comics/${COMIC}/capitulos/pdf`)
    .set(...bearer(user))
    .field('number', '99')
    .field('title', 'El regreso')
    .attach('pdf', Buffer.from('%PDF-1.4'), 'capitulo.pdf');

/** El aviso se guarda después de responder, así que se espera a que aparezca. */
async function saved(total: number) {
  for (let attempt = 0; attempt < 50; attempt++) {
    if ((await Notification.countDocuments()) >= total) break;
    await new Promise((done) => setTimeout(done, 20));
  }
  return Notification.find().lean();
}

describe('Notificaciones guardadas (RF-09)', () => {
  let publisher: TestUser;
  let follower: TestUser;

  beforeAll(async () => {
    await startDb();
    app = await startRealApp();
  }, 180_000);

  afterAll(async () => {
    await app.close();
    await stopDb();
  });

  beforeEach(async () => {
    await loadComics();
    publisher = await createUser('publicador@dondo.test');
    follower = await createUser('lector@dondo.test');
    await Comic.updateOne({ _id: COMIC }, { owner: publisher.id });
  });

  afterEach(clearDb);

  describe('al publicar un capítulo', () => {
    it('guarda un aviso sin leer por cada seguidor, aunque no esté conectado', async () => {
      await Favorite.create([
        { userId: follower.id, comicId: COMIC },
        { userId: publisher.id, comicId: COMIC },
      ]);

      await publishChapter(publisher);
      const notifications = await saved(1);

      expect(notifications).toHaveLength(1);
      expect(String(notifications[0]!.userId)).toBe(follower.id);
      expect(notifications[0]).toMatchObject({
        type: 'new_chapter',
        readAt: null,
        payload: { comicId: COMIC, chapterNumber: 99, chapterTitle: 'El regreso' },
      });
      expect(notifications[0]!.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('API (RNF-06)', () => {
    const list = (user: TestUser) =>
      request(app.url)
        .get('/notifications')
        .set(...bearer(user));
    const read = (user: TestUser, id: string) =>
      request(app.url)
        .patch(`/notifications/${id}/read`)
        .set(...bearer(user));
    const readAll = (user: TestUser) =>
      request(app.url)
        .patch('/notifications/read-all')
        .set(...bearer(user));

    /** Crea un aviso fechado en el minuto indicado. */
    const create = (user: TestUser, minute: number) =>
      Notification.create({
        userId: user.id,
        type: 'new_chapter',
        payload: { comicId: COMIC, chapterTitle: `Capítulo ${minute}` },
        createdAt: new Date(Date.UTC(2026, 10, 25, 0, minute)),
      });

    const unread = (user: TestUser) =>
      Notification.countDocuments({ userId: user.id, readAt: null });

    it.each([
      ['get', '/notifications'],
      ['patch', '/notifications/read-all'],
      ['patch', '/notifications/6745a1b2c3d4e5f6a7b8c9d0/read'],
    ] as const)('%s %s sin sesión responde 401', async (method, url) => {
      const response = await request(app.url)[method](url);

      expect(response.status).toBe(401);
    });

    it('lista solo las propias, de la más reciente a la más antigua', async () => {
      await create(follower, 1);
      await create(publisher, 2);
      await create(follower, 3);

      const response = await list(follower);

      expect(response.status).toBe(200);
      expect(
        (response.body as { payload: { chapterTitle: string } }[]).map(
          (item) => item.payload.chapterTitle,
        ),
      ).toEqual(['Capítulo 3', 'Capítulo 1']);
      expect(response.body[0]).toMatchObject({ id: expect.any(String), readAt: null });
      expect(response.body[0]).not.toHaveProperty('userId');
    });

    it.each([
      [100, 100],
      [101, 100],
    ])('con %i avisos regresa %i', async (total, expected) => {
      await Promise.all(Array.from({ length: total }, (_, minute) => create(follower, minute)));

      const response = await list(follower);

      expect(response.body).toHaveLength(expected);
    });

    it('marca una como leída y conserva la primera fecha de lectura', async () => {
      const { id } = await create(follower, 1);

      const first = await read(follower, id as string);
      const second = await read(follower, id as string);

      expect(first.status).toBe(200);
      expect(first.body.readAt).toEqual(expect.any(String));
      expect(second.body.readAt).toBe(first.body.readAt);
    });

    it('no deja marcar la de otra persona', async () => {
      const { id } = await create(publisher, 1);

      const response = await read(follower, id as string);

      expect(response.status).toBe(404);
      expect(await unread(publisher)).toBe(1);
    });

    it.each([
      ['6745a1b2c3d4e5f6a7b8c9d0', 404],
      ['no-es-un-id', 400],
    ])('marcar el id %s responde %i', async (id, status) => {
      const response = await read(follower, id);

      expect(response.status).toBe(status);
    });

    it('marca todas las propias y no las ajenas', async () => {
      await create(follower, 1);
      await create(follower, 2);
      await create(publisher, 3);

      const response = await readAll(follower);

      expect(response.status).toBe(200);
      expect(await unread(follower)).toBe(0);
      expect(await unread(publisher)).toBe(1);
    });
  });

  describe('al borrar', () => {
    const create = (userId: string, comicId: string) =>
      Notification.create({ userId, type: 'new_chapter', payload: { comicId } });

    it('un cómic, se borran sus avisos y no los de otros', async () => {
      const admin = await createUser('admin@dondo.test');
      await create(follower.id, COMIC);
      await create(follower.id, 'initial-d');

      const response = await request(app.url)
        .delete(`/comics/${COMIC}`)
        .set(...bearer(admin));

      expect(response.status).toBe(200);
      const left = await Notification.find().lean();
      expect(left.map((item) => item.payload.comicId)).toEqual(['initial-d']);
    });

    it('un usuario, se borran sus avisos y no los de otros', async () => {
      const admin = await createUser('admin@dondo.test');
      await create(follower.id, COMIC);
      await create(publisher.id, COMIC);

      const response = await request(app.url)
        .delete(`/users/${follower.id}`)
        .set(...bearer(admin));

      expect(response.status).toBe(200);
      const left = await Notification.find().lean();
      expect(left.map((item) => String(item.userId))).toEqual([publisher.id]);
    });
  });
});
