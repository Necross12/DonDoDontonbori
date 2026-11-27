/*
Subir capítulos como publicador. Un capítulo es un PDF o un grupo de imágenes, nunca las dos cosas.
Los archivos se arman en memoria (unos cuantos bytes) y la subida a S3 se simula.

Datos: datos/subir-capitulo.csv
  comic: "propio" = un cómic que el publicador acaba de crear; cualquier otro valor es un id que no existe
  archivos: nombres separados por "|"; el tipo de cada uno sale de su extensión
*/
import '../configuracion/env';
import { extname, join } from 'node:path';
import request from 'supertest';
import Comic from '../../../backend/src/models/comic';
import { leerCsv, lista } from '../../compartido/leer-csv';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

// Sin S3 real: solo se necesita la URL que regresaría
jest.mock('../../../backend/src/config/s3', () => ({
  uploadObject: async (key: string) => `https://s3.test/${key}`,
  deleteObject: async () => undefined,
}));

const app = buildApp();
const casos = leerCsv(join(__dirname, 'datos', 'subir-capitulo.csv'));

const TIPOS: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
const CONTENIDO: Record<string, Buffer> = {
  '.pdf': Buffer.from('%PDF-1.4\n%%EOF\n'),
  '.png': Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  '.jpg': Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
};

let publicador: TestUser;
let comicPropio: string;

beforeAll(startDb, 180_000);
afterAll(stopDb);
afterEach(clearDb);

beforeEach(async () => {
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
  comicPropio = creado.body.id ?? creado.body._id;
});

describe('Como publicador, subir capítulos', () => {
  it.each(casos)('$caso $descripcion', async (caso) => {
    const comic = caso['comic'] === 'propio' ? comicPropio : (caso['comic'] ?? '');
    const campo = caso['tipo'] === 'pdf' ? 'pdf' : 'images';

    let peticion = request(app)
      .post(`/comics/${comic}/capitulos/${caso['tipo']}`)
      .set(...bearer(publicador))
      .field('number', '1')
      .field('title', 'Capítulo 1');
    for (const archivo of lista(caso['archivos'])) {
      const extension = extname(archivo);
      peticion = peticion.attach(campo, CONTENIDO[extension] as Buffer, {
        filename: archivo,
        contentType: TIPOS[extension] as string,
      });
    }
    const respuesta = await peticion;

    expect(respuesta.status).toBe(Number(caso['expected_status']));
    if (caso['expected_message']) expect(respuesta.body.message).toBe(caso['expected_message']);

    const guardado = await Comic.findById(comicPropio);
    if (respuesta.status !== 201) {
      // Si se rechaza, el cómic se queda sin capítulos
      expect(guardado?.chapters).toHaveLength(0);
      return;
    }

    const [capitulo] = guardado?.chapters ?? [];
    if (caso['tipo'] === 'pdf') {
      expect(capitulo).toMatchObject({ type: 'pdf', fileName: caso['archivos'] });
    } else {
      // Las páginas quedan en el mismo orden en que se subieron
      expect(capitulo?.type).toBe('images');
      expect(capitulo?.imageUrls).toHaveLength(Number(caso['paginas']));
      expect(capitulo?.imageUrls?.[0]).toContain('pagina-001');
    }
  });
});
