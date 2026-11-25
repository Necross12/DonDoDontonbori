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
});
