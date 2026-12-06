/*
Modelos de dominio del detalle y del lector (src/app/shared/models/): Chapter, Involved y Comic.
Son clases sin dependencias, así que se prueban directo, sin TestBed.

Datos: datos/capitulos.csv (EP y BVA del número y del tipo de capítulo), datos/involucrados.csv,
datos/estados.csv, datos/navegacion.csv y los cómics de test/compartido/datos/ (Initial D, 18 capítulos).
Una celda vacía significa que el campo no viene.
*/
import { Chapter } from '../../../src/app/shared/models/chapter';
import type { ChapterType } from '../../../src/app/shared/models/chapter-type';
import { Comic } from '../../../src/app/shared/models/comic';
import type { ComicStatus } from '../../../src/app/shared/models/comic-status';
import { Involved, type InvolvedRole } from '../../../src/app/shared/models/involved/involved';
import { fileNameFromUrl } from '../../../src/app/shared/utils/file-name';
import { lista } from '../../compartido/leer-csv';
import { comicCompartido, datosCsv, opcional } from './apoyo';

const capitulos = datosCsv('capitulos.csv');
const involucrados = datosCsv('involucrados.csv');
const estados = datosCsv('estados.csv');
const navegacion = datosCsv('navegacion.csv');

const comicCon = (cambios: { status?: ComicStatus; involved?: Involved[] } = {}) =>
  new Comic(
    'prueba',
    'Cómic de prueba',
    'Una sinopsis de prueba con más de veinte caracteres.',
    '/portada.jpg',
    'DonDo Pruebas',
    ['Acción'],
    cambios.involved ?? [],
    [],
    cambios.status,
  );

describe('Chapter (DET-06)', () => {
  describe.each(capitulos)('$descripcion', (fila) => {
    let capitulo: Chapter;

    beforeEach(() => {
      capitulo = new Chapter(
        Number(fila['number']),
        fila['title'] ?? '',
        opcional(fila['pdfUrl']),
        fila['type'] as ChapterType,
        fila['imageUrls'] ? lista(fila['imageUrls']) : undefined,
        opcional(fila['fileName']),
        fila['size'] ? Number(fila['size']) : undefined,
      );
    });

    it(`${fila['caso']} la etiqueta es "${fila['label']}"`, () => {
      expect(capitulo.label).toBe(fila['label']);
    });

    it(`${fila['caso']} el tipo se muestra como "${fila['typeLabel']}"`, () => {
      expect(capitulo.typeLabel).toBe(fila['typeLabel']);
    });

    it(`${fila['caso']} tiene ${fila['pageCount']} páginas y la miniatura correcta`, () => {
      expect(capitulo.pageCount).toBe(Number(fila['pageCount']));
      expect(capitulo.thumbnail).toBe(opcional(fila['thumbnail']));
    });

    it(`${fila['caso']} el nombre visible es "${fila['displayName']}"`, () => {
      expect(capitulo.displayName).toBe(fila['displayName']);
    });
  });

  it('DET-06 sin tipo se trata como PDF (capítulos anteriores a la Entrega 4)', () => {
    const capitulo = new Chapter(1, 'Viejo', '/viejo.pdf');

    expect(capitulo.type).toBe('pdf');
    expect(capitulo.typeLabel).toBe('PDF');
  });

  it('DET-06 un tipo fuera del catálogo se muestra tal cual', () => {
    const capitulo = new Chapter(1, 'Raro', undefined, 'epub' as ChapterType);

    expect(capitulo.typeLabel).toBe('epub');
    expect(capitulo.thumbnail).toBeUndefined();
  });
});

describe('fileNameFromUrl (nombre visible de un PDF)', () => {
  it('DET-06 sin nombre en la URL y sin respaldo usa "archivo"', () => {
    expect(fileNameFromUrl('/uploads/')).toBe('archivo');
  });

  it('DET-06 con nombre en la URL no usa el respaldo', () => {
    expect(fileNameFromUrl('https://s3.test/a/b/capitulo%201.pdf', 'respaldo.pdf')).toBe(
      'capitulo 1.pdf',
    );
  });
});

describe('Involved (DET-01)', () => {
  it.each(involucrados)('$descripcion: $name', (fila) => {
    const persona = new Involved(fila['name'] ?? '', fila['role'] as InvolvedRole);

    expect(persona.isWriter).toBe(fila['isWriter'] === 'si');
    expect(persona.isArtist).toBe(fila['isArtist'] === 'si');
    expect(persona.roleLabel).toBe(fila['roleLabel']);
  });
});

describe('Comic', () => {
  it.each(estados)('$caso $descripcion se muestra como "$statusLabel"', (fila) => {
    expect(comicCon({ status: fila['status'] as ComicStatus }).statusLabel).toBe(
      fila['statusLabel'],
    );
  });

  it('DET-01 sin estado se crea "En publicación"', () => {
    expect(comicCon().statusLabel).toBe('En publicación');
  });

  it('DET-01 separa escritores y dibujantes, también si una persona hace las dos cosas', () => {
    const initialD = comicCompartido('initial-d');

    expect(initialD.writers.map((p) => p.name)).toEqual(['Shūichi Shigeno']);
    expect(initialD.artists.map((p) => p.name)).toEqual(['Shūichi Shigeno']);
  });

  it('DET-04 un cómic sin personas no tiene escritores ni dibujantes', () => {
    const comic = comicCon();

    expect(comic.writers).toEqual([]);
    expect(comic.artists).toEqual([]);
  });

  describe('getChapter con Initial D (capítulos 1 a 18)', () => {
    const initialD = comicCompartido('initial-d');

    it.each(navegacion)('$caso $descripcion', (fila) => {
      const capitulo = initialD.getChapter(Number(fila['capitulo']));

      if (fila['muestra']) {
        expect(capitulo?.label).toBe(fila['muestra']);
      } else {
        expect(capitulo).toBeUndefined();
      }
    });
  });
});
