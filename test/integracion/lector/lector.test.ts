/*
Detalle del cómic y sus capítulos con la API real (Supertest + MongoDB en memoria), M3 · KAN-87.
Es lo que recibe el lector: GET /comics/:id con los datos del cómic y la lista de capítulos.

Datos: los cómics de test/compartido/datos/ (Initial D con 18 capítulos, Ben 10: Dynamite y
Absolute Batman con 4), datos/ids-inexistentes.csv (EP) y datos/capitulos-limite.csv (BVA).
Los cómics sin capítulos, desordenados o de imágenes se crean en cada prueba.
*/
import '../configuracion/env';
import { join } from 'node:path';
import request from 'supertest';
import Comic, { type IChapter } from '../../../backend/src/models/comic';
import { comicsDePrueba } from '../../compartido/datos';
import { leerCsv } from '../../compartido/leer-csv';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, loadComics } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();

const idsInexistentes = leerCsv(join(__dirname, 'datos', 'ids-inexistentes.csv'));
const capitulosLimite = leerCsv(join(__dirname, 'datos', 'capitulos-limite.csv'));

interface CapituloRespuesta {
  number: number;
  title: string;
  type: string;
  pdfUrl?: string;
  imageUrls?: string[];
}

/** Un cómic válido con los capítulos que pida la prueba; se guarda directo en la base. */
const crearComic = (id: string, chapters: Partial<IChapter>[]) =>
  Comic.create({
    _id: id,
    title: `Cómic ${id}`,
    description: 'Cómic creado solo para las pruebas de integración del lector.',
    cover: '/recursos/portada-default.png',
    publisher: 'DonDo Pruebas',
    genres: ['Acción'],
    involved: [{ name: 'Ana Pruebas', role: 'writer' }],
    chapters,
  });

const numeros = (body: { chapters: CapituloRespuesta[] }) => body.chapters.map((c) => c.number);

beforeAll(startDb, 180_000);
afterAll(stopDb);
beforeEach(loadComics);
afterEach(clearDb);

describe('Detalle del cómic (GET /comics/:id)', () => {
  it.each(comicsDePrueba())(
    'DET-01 $title trae todos los datos del detalle y sus capítulos',
    async (esperado) => {
      const respuesta = await request(app).get(`/comics/${esperado.id}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toMatchObject({
        id: esperado.id,
        title: esperado.title,
        description: esperado.description,
        cover: esperado.cover,
        publisher: esperado.publisher,
        status: esperado.status,
        genres: esperado.genres,
        involved: esperado.involved,
      });
      expect(respuesta.body.chapters).toEqual(
        esperado.chapters.map((capitulo) => ({ ...capitulo, type: 'pdf' })),
      );
      // Solo el id que espera el frontend; nada interno de MongoDB
      expect(respuesta.body).not.toHaveProperty('_id');
      expect(respuesta.body).not.toHaveProperty('__v');
    },
  );

  it('DET-04 un cómic con 0 capítulos responde 200 con la lista vacía', async () => {
    await crearComic('sin-capitulos', []);

    const respuesta = await request(app).get('/comics/sin-capitulos');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.chapters).toEqual([]);
  });

  it('DET-03 la API entrega los capítulos en el orden guardado (3, 1, 2)', async () => {
    // El orden por número lo pone la interfaz (KAN-93); el panel permite reordenarlos a mano.
    await crearComic('desordenado', [
      { number: 3, title: 'Tres', pdfUrl: '/tres.pdf' },
      { number: 1, title: 'Uno', pdfUrl: '/uno.pdf' },
      { number: 2, title: 'Dos', pdfUrl: '/dos.pdf' },
    ]);

    const respuesta = await request(app).get('/comics/desordenado');

    expect(respuesta.status).toBe(200);
    expect(numeros(respuesta.body)).toEqual([3, 1, 2]);
  });

  it.each(idsInexistentes)('DET-05 $descripcion → 404 "Cómic no encontrado."', async (fila) => {
    const respuesta = await request(app).get(`/comics/${fila['id']}`);

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ success: false, message: 'Cómic no encontrado.' });
  });

  it('DET-05 un cómic retirado por el administrador ya no se puede abrir', async () => {
    const admin = await createUser('admin@dondo.test');
    expect((await request(app).get('/comics/initial-d')).status).toBe(200);

    const retiro = await request(app)
      .delete('/comics/initial-d')
      .set(...bearer(admin));
    const respuesta = await request(app).get('/comics/initial-d');

    expect(retiro.status).toBe(200);
    expect(respuesta.status).toBe(404);
  });

  it('DET-01 no hace falta sesión para ver el detalle (lector anónimo)', async () => {
    const respuesta = await request(app).get('/comics/ben-10-dynamite').set('Authorization', '');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.title).toBe('Ben 10: Dynamite');
  });
});

describe('Capítulos que recibe el lector', () => {
  it('LEC-01 Initial D trae los capítulos 1 a 18, sin repetidos y cada uno con su PDF', async () => {
    const respuesta = await request(app).get('/comics/initial-d');
    const capitulos: CapituloRespuesta[] = respuesta.body.chapters;

    expect(numeros(respuesta.body)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(new Set(numeros(respuesta.body)).size).toBe(18);
    capitulos.forEach((capitulo) =>
      expect(capitulo.pdfUrl).toBe(`/comics/initial-d/chapters/Initial_D_${capitulo.number}.pdf`),
    );
  });

  it.each(capitulosLimite)('$caso $descripcion (capítulo $capitulo)', async (fila) => {
    const respuesta = await request(app).get(`/comics/${fila['comic']}`);
    const capitulo = respuesta.body.chapters.find(
      (candidato: CapituloRespuesta) => candidato.number === Number(fila['capitulo']),
    );

    expect(respuesta.status).toBe(200);
    if (fila['existe'] === 'si') {
      expect(capitulo).toMatchObject({ type: 'pdf', pdfUrl: expect.stringMatching(/\.pdf$/) });
    } else {
      expect(capitulo).toBeUndefined();
    }
  });

  it('LEC-06 un capítulo de imágenes trae sus páginas en el orden en que se subieron', async () => {
    const paginas = ['p-003.jpg', 'p-001.jpg', 'p-002.jpg'].map((p) => `https://s3.test/${p}`);
    await crearComic('de-imagenes', [
      { number: 1, title: 'Uno', type: 'images', imageUrls: paginas },
    ]);

    const respuesta = await request(app).get('/comics/de-imagenes');
    const [capitulo] = respuesta.body.chapters as CapituloRespuesta[];

    expect(capitulo).toMatchObject({ number: 1, type: 'images', imageUrls: paginas });
    expect(capitulo).not.toHaveProperty('pdfUrl');
  });

  it('LEC-06 un capítulo guardado sin tipo (anterior a la Entrega 4) se entrega como PDF', async () => {
    await crearComic('viejo', [{ number: 1, title: 'Uno', pdfUrl: '/viejo.pdf' }]);

    const respuesta = await request(app).get('/comics/viejo');

    expect(respuesta.body.chapters[0]).toEqual({
      number: 1,
      title: 'Uno',
      type: 'pdf',
      pdfUrl: '/viejo.pdf',
    });
  });
});

describe('Progreso de lectura (RF-06)', () => {
  // Bloqueadas: el modelo reading_progress y sus endpoints todavía no existen (KAN-12).
  it.todo('PRG-01 con sesión, abrir un capítulo lo registra como leído una sola vez (KAN-12)');
  it.todo('PRG-02 sin sesión, abrir un capítulo no crea ningún registro (KAN-12)');
});
