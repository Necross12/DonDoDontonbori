/*
Mapper de DTO a modelo (src/app/shared/api/comic.mapper.ts) y lectura del detalle por HTTP
(HttpComicRepository.getById). La respuesta de la API se simula con HttpTestingController:
la prueba no sale a la red.

Datos: datos/comics-dto.json (DTO completo, sin listas, sin capítulos y con capítulos desordenados).
*/
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../src/environments/environment';
import { resolveCover, toComic } from '../../../src/app/shared/api/comic.mapper';
import { Chapter } from '../../../src/app/shared/models/chapter';
import { Comic } from '../../../src/app/shared/models/comic';
import { Involved } from '../../../src/app/shared/models/involved/involved';
import { HttpComicRepository } from '../../../src/app/shared/repositories/http-comic-repository';
import { dtoDePrueba } from './apoyo';

describe('toComic (DET-06)', () => {
  it('DET-06 un DTO completo se convierte en el modelo de dominio con todos sus datos', () => {
    const dto = dtoDePrueba('completo');

    const comic = toComic(dto);

    expect(comic).toBeInstanceOf(Comic);
    expect(comic).toMatchObject({
      id: 'absolute-batman',
      title: 'Absolute Batman',
      description: dto.description,
      cover: dto.cover,
      publisher: 'DC Comics',
      genres: ['Superhéroes', 'Acción', 'Crimen'],
      status: 'ongoing',
      ownerId: '665f1c2e9b1e8a0012345678',
    });
  });

  it('DET-06 las personas se convierten en Involved con su rol', () => {
    const comic = toComic(dtoDePrueba('completo'));

    expect(comic.involved.every((persona) => persona instanceof Involved)).toBe(true);
    expect(comic.writers.map((p) => p.name)).toEqual(['Scott Snyder']);
    expect(comic.artists.map((p) => p.name)).toEqual(['Nick Dragotta']);
  });

  it('DET-06 los capítulos conservan tipo, archivo, tamaño y páginas', () => {
    const [pdf, imagenes] = toComic(dtoDePrueba('completo')).chapters;

    expect(pdf).toBeInstanceOf(Chapter);
    expect(pdf).toMatchObject({
      number: 1,
      type: 'pdf',
      pdfUrl: '/comics/absolute-batman/chapters/Absolute_Batman_1.pdf',
      fileName: 'Absolute_Batman_1.pdf',
      size: 1048576,
    });
    expect(imagenes).toMatchObject({ number: 2, type: 'images', pdfUrl: undefined });
    expect(imagenes?.pageCount).toBe(2);
  });

  it('DET-06 un capítulo sin fileName ni size los deja vacíos para que la interfaz muestre "—"', () => {
    const imagenes = toComic(dtoDePrueba('completo')).chapters[1];

    expect(imagenes?.fileName).toBeUndefined();
    expect(imagenes?.size).toBeUndefined();
  });

  it('DET-04 un DTO sin géneros, personas ni capítulos queda con listas vacías y estado por defecto', () => {
    const comic = toComic(dtoDePrueba('sinListas'));

    expect(comic.genres).toEqual([]);
    expect(comic.involved).toEqual([]);
    expect(comic.chapters).toEqual([]);
    expect(comic.status).toBe('ongoing');
    expect(comic.ownerId).toBeUndefined();
  });

  it('DET-03 el mapper conserva el orden en que llegan los capítulos', () => {
    // El orden por número lo tiene que poner la interfaz (KAN-93); ver detalle.test.ts
    const numeros = toComic(dtoDePrueba('desordenado')).chapters.map((c) => c.number);

    expect(numeros).toEqual([3, 1, 2]);
  });
});

describe('resolveCover (portadas servidas por la API)', () => {
  it('POR-10 la ruta /comics/:id/portada de la API se completa con la URL del backend', () => {
    expect(resolveCover('/comics/ben-10/portada?v=1700000000000')).toBe(
      `${environment.authUrl}/comics/ben-10/portada?v=1700000000000`,
    );
  });

  it.each([
    ['un recurso del propio frontend', '/recursos/portada-default.jpg'],
    ['una URL absoluta de S3', 'https://bucket.s3.amazonaws.com/comics/ben-10/portada.jpg'],
    ['una data URL', 'data:image/png;base64,iVBORw0KGgo='],
    ['una ruta parecida que no es la de la API', '/comics/ben-10/portadas/1.jpg'],
  ])('POR-10 %s se deja igual', (_caso, cover) => {
    expect(resolveCover(cover)).toBe(cover);
  });

  it('POR-10 toComic usa la portada ya resuelta', () => {
    const comic = toComic({
      ...dtoDePrueba('completo'),
      cover: '/comics/absolute-batman/portada?v=1',
    });

    expect(comic.cover).toBe(`${environment.authUrl}/comics/absolute-batman/portada?v=1`);
  });
});

describe('HttpComicRepository.getById (respuesta de la API simulada)', () => {
  let repositorio: HttpComicRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    repositorio = TestBed.inject(HttpComicRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('DET-01 pide GET /comics/:id y entrega el cómic ya convertido', () => {
    let recibido: Comic | undefined;

    repositorio.getById('absolute-batman').subscribe((comic) => (recibido = comic));
    const peticion = http.expectOne(`${environment.authUrl}/comics/absolute-batman`);
    peticion.flush(dtoDePrueba('completo'));

    expect(peticion.request.method).toBe('GET');
    expect(recibido).toBeInstanceOf(Comic);
    expect(recibido?.chapters.map((c) => c.label)).toEqual(['Capítulo 01', 'Capítulo 02']);
  });

  it('DET-05 codifica el id en la URL y deja pasar el 404 de un cómic inexistente', () => {
    let estado: number | undefined;

    repositorio
      .getById('no existe/1')
      .subscribe({ error: (error: HttpErrorResponse) => (estado = error.status) });
    const peticion = http.expectOne(`${environment.authUrl}/comics/no%20existe%2F1`);
    peticion.flush(
      { success: false, message: 'Cómic no encontrado.' },
      { status: 404, statusText: 'Not Found' },
    );

    expect(estado).toBe(404);
  });
});
