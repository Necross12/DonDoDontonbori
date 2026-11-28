import '../configuracion/env';
import request from 'supertest';
import { io, type Socket } from 'socket.io-client';
import Comic from '../../../backend/src/models/comic';
import Favorite from '../../../backend/src/models/favorite';
import { bearer, createUser, loadComics, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';
import { startRealApp, type RealApp } from '../configuracion/realApp';

// La base en memoria la abre startDb()
jest.mock('../../../backend/src/dataBase/mongodb', () => ({ connectDB: async () => undefined }));
// Sin S3 real: solo se necesita la URL que regresaría
jest.mock('../../../backend/src/config/s3', () => ({
  uploadObject: async (key: string) => `https://s3.test/${key}`,
  deleteObject: async () => undefined,
}));

const COMIC = 'absolute-batman';

let app: RealApp;
const sockets: Socket[] = [];

/** Abre una "pestaña" del usuario y junta los avisos que le llegan. */
async function openTab(user: TestUser): Promise<{ socket: Socket; notices: unknown[] }> {
  const socket = io(app.url, { auth: { token: user.token }, reconnection: false });
  sockets.push(socket);
  const notices: unknown[] = [];
  socket.on('notification:new', (notice) => notices.push(notice));
  await new Promise<void>((done, fail) => {
    socket.once('connect', () => done());
    socket.once('connect_error', fail);
  });
  return { socket, notices };
}

const rejection = (token?: string): Promise<string> => {
  const socket = io(app.url, { auth: token ? { token } : {}, reconnection: false });
  sockets.push(socket);
  return new Promise((done) => socket.once('connect_error', (error) => done(error.message)));
};

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** El aviso sale después de responder 201: se espera a que llegue en vez de un tiempo fijo. */
async function waitUntil(condition: () => boolean, timeoutMs = 5_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!condition() && Date.now() < deadline) await wait(25);
}

const publishers = {
  pdf: (user: TestUser) =>
    request(app.url)
      .post(`/comics/${COMIC}/capitulos/pdf`)
      .set(...bearer(user))
      .field('number', '99')
      .field('title', 'El regreso')
      .attach('pdf', Buffer.from('%PDF-1.4'), 'capitulo.pdf'),
  imagenes: (user: TestUser) =>
    request(app.url)
      .post(`/comics/${COMIC}/capitulos/imagenes`)
      .set(...bearer(user))
      .field('number', '99')
      .field('title', 'El regreso')
      .attach('images', Buffer.from('imagen'), 'pagina.png'),
};

describe('Aviso de capítulo nuevo en tiempo real (RF-09)', () => {
  let publisher: TestUser;
  let follower: TestUser;
  let other: TestUser;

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
    other = await createUser('publicador2@dondo.test');
    await Comic.updateOne({ _id: COMIC }, { owner: publisher.id });
  });

  afterEach(async () => {
    sockets.splice(0).forEach((socket) => socket.disconnect());
    jest.restoreAllMocks();
    await clearDb();
  });

  it('RT-04 sin token se rechaza la conexión', async () => {
    expect(await rejection()).toBe('Necesitas iniciar sesión.');
  });

  it('RT-04 con un token inválido se rechaza la conexión', async () => {
    expect(await rejection('x.y.z')).toBe('Token inválido o expirado.');
  });

  it.each(['pdf', 'imagenes'] as const)(
    'RT-05 capítulo de %s: avisa solo a quien lo tiene en favoritos y no publicó',
    async (type) => {
      await Favorite.create([
        { userId: follower.id, comicId: COMIC },
        { userId: publisher.id, comicId: COMIC },
        { userId: other.id, comicId: 'initial-d' },
      ]);
      const followerTabs = [await openTab(follower), await openTab(follower)];
      const publisherTab = await openTab(publisher);
      const otherTab = await openTab(other);

      const response = await publishers[type](publisher);
      await waitUntil(() => followerTabs.every((tab) => tab.notices.length > 0));
      // Margen para que un aviso de más (duplicado o a quien no toca) también se note
      await wait(200);

      expect(response.status).toBe(201);
      const notice = expect.objectContaining({
        id: expect.any(String),
        type: 'new_chapter',
        readAt: null,
        payload: {
          comicId: COMIC,
          comicTitle: 'Absolute Batman',
          chapterNumber: 99,
          chapterTitle: 'El regreso',
        },
      });
      expect(followerTabs.map((tab) => tab.notices)).toEqual([[notice], [notice]]);
      expect(publisherTab.notices).toEqual([]);
      expect(otherTab.notices).toEqual([]);
    },
  );

  it('RT-05 si el aviso falla, el capítulo se publica igual', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(Favorite, 'find').mockImplementation(() => {
      throw new Error('sin base de datos');
    });

    const response = await publishers.pdf(publisher);
    await wait(100);

    expect(response.status).toBe(201);
    expect(error).toHaveBeenCalledWith('No se pudo avisar del capítulo nuevo:', expect.any(Error));
  });
});
