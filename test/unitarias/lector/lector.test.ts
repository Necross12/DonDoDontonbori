/*
Lector de capítulos (src/app/pages/comics/reader/) con su plantilla real y la del visor de PDF.
Se navega con RouterTestingHarness a /comics/:id/leer/:chapter.

Datos: datos/navegacion.csv (BVA sobre los capítulos 1 a 18 de Initial D, de
test/compartido/datos/) y datos/comics-dto.json (capítulo de imágenes y capítulos desordenados).
Dobles de prueba: ComicRepository, Room, Realtime y Toast (apoyo.ts).

Las pruebas con it.failing documentan defectos abiertos (ver casos/m3-detalle-lector.md).
*/
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NEVER, of, throwError } from 'rxjs';
import { Reader } from '../../../src/app/pages/comics/reader/reader';
import { ApiError } from '../../../src/app/shared/api/api-error';
import { toComic } from '../../../src/app/shared/api/comic.mapper';
import { ReadStatus } from '../../../src/app/shared/services/read-status';
import {
  comicCompartido,
  crearDobles,
  datosCsv,
  dtoDePrueba,
  texto,
  usarPlantillasReales,
} from './apoyo';

const navegacion = datosCsv('navegacion.csv');

type Dobles = ReturnType<typeof crearDobles>;

describe('Lector de capítulos', () => {
  let dobles: Dobles;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    dobles = crearDobles();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'comics/:id', children: [] },
          { path: 'comics/:id/leer/:chapter', component: Reader },
          { path: 'catalogo', children: [] },
          // Solo para caja blanca: el lector en una ruta sin :id ni :chapter
          { path: 'lector-sin-parametros', component: Reader },
        ]),
        ...dobles.providers,
      ],
    });
    usarPlantillasReales();
    harness = await RouterTestingHarness.create();
  });

  const leer = async (id: string, capitulo: string | number): Promise<HTMLElement> => {
    await harness.navigateByUrl(`/comics/${id}/leer/${capitulo}`, Reader);
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  };

  const enlace = (pagina: HTMLElement, nombre: string) =>
    Array.from(pagina.querySelectorAll('a')).find((a) => texto(a) === nombre);

  describe('navegación entre capítulos de Initial D (18 capítulos)', () => {
    beforeEach(() => {
      dobles.repositorio.getById.mockReturnValue(of(comicCompartido('initial-d')));
    });

    it.each(navegacion)('$caso $descripcion', async (fila) => {
      const pagina = await leer('initial-d', fila['capitulo'] ?? '');

      if (!fila['muestra']) {
        // LEC-03: el cómic existe, pero no el capítulo
        expect(texto(pagina.querySelector('[role="status"] p'))).toBe('Capítulo no encontrado.');
        expect(enlace(pagina, 'Volver al cómic')?.getAttribute('href')).toBe('/comics/initial-d');
        expect(pagina.querySelectorAll('app-pdf-viewer')).toHaveLength(0);
        return;
      }

      expect(texto(pagina.querySelector('.current'))).toBe(fila['muestra']);
      expect(enlace(pagina, 'Anterior')?.getAttribute('href')).toBe(
        fila['anterior'] ? `/comics/initial-d/leer/${fila['anterior']}` : undefined,
      );
      expect(enlace(pagina, 'Siguiente')?.getAttribute('href')).toBe(
        fila['siguiente'] ? `/comics/initial-d/leer/${fila['siguiente']}` : undefined,
      );
    });

    it('LEC-06 un capítulo en PDF se abre en el visor con su archivo y un título accesible', async () => {
      const pagina = await leer('initial-d', 1);
      const visor = pagina.querySelector('app-pdf-viewer iframe');

      expect(visor?.getAttribute('src')).toBe('/comics/initial-d/chapters/Initial_D_1.pdf');
      expect(visor?.getAttribute('title')).toBe('Initial D - Capítulo 01');
    });

    it('LEC-01 al pasar al siguiente desde el 17 se carga el 18 sin volver a pedir el cómic', async () => {
      await leer('initial-d', 17);

      const pagina = await leer('initial-d', 18);

      expect(texto(pagina.querySelector('.current'))).toBe('Capítulo 18');
      expect(dobles.repositorio.getById).toHaveBeenCalledTimes(1);
    });

    it('el enlace "Volver a Initial D" lleva al detalle del cómic', async () => {
      const pagina = await leer('initial-d', 5);

      expect(enlace(pagina, 'Volver a Initial D')?.getAttribute('href')).toBe('/comics/initial-d');
    });

    it('entra a la sala del cómic y sale al cerrar el lector', async () => {
      await leer('initial-d', 1);

      expect(dobles.sala.join).toHaveBeenCalledWith('initial-d');
      await harness.navigateByUrl('/catalogo');
      expect(dobles.sala.leave).toHaveBeenCalledTimes(1);
    });

    it('muestra cuántas personas están leyendo', async () => {
      dobles.sala.viewerCount.set(3);

      const pagina = await leer('initial-d', 1);

      expect(texto(pagina.querySelector('.viewers'))).toBe('3 leyendo ahora');
    });

    describe('estado de lectura (ReadStatus)', () => {
      const icono = (pagina: HTMLElement) =>
        pagina.querySelector('.toolbar .badge-read') as HTMLElement;

      it('abrir un capítulo lo marca como leído', async () => {
        const pagina = await leer('initial-d', 1);

        expect(TestBed.inject(ReadStatus).isRead('initial-d', 1)).toBe(true);
        expect(icono(pagina).getAttribute('aria-pressed')).toBe('true');
      });

      it('el ícono de la barra alterna entre leído y no leído', async () => {
        const pagina = await leer('initial-d', 1);

        icono(pagina).click();
        harness.detectChanges();
        expect(TestBed.inject(ReadStatus).isRead('initial-d', 1)).toBe(false);
        expect(icono(pagina).getAttribute('aria-label')).toBe('Marcar como leído');

        icono(pagina).click();
        harness.detectChanges();
        expect(TestBed.inject(ReadStatus).isRead('initial-d', 1)).toBe(true);
      });

      it('un capítulo que no existe no se marca', async () => {
        await leer('initial-d', 99);

        expect(TestBed.inject(ReadStatus).isRead('initial-d', 99)).toBe(false);
      });
    });

    // Regresión del defecto KAN-96 (ya corregido): la barra repetía la etiqueta del capítulo.
    it('LEC-07 la barra muestra el capítulo actual una sola vez', async () => {
      const pagina = await leer('initial-d', 1);

      expect(pagina.querySelectorAll('.toolbar .current')).toHaveLength(1);
    });
  });

  it('LEC-06 un capítulo de imágenes muestra sus páginas en orden y sin visor de PDF', async () => {
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));

    const pagina = await leer('absolute-batman', 2);
    const paginas = Array.from(pagina.querySelectorAll('.image-strip img'));

    expect(paginas.map((img) => img.getAttribute('src'))).toEqual([
      'https://s3.test/batman/2/pagina-001.jpg',
      'https://s3.test/batman/2/pagina-002.jpg',
    ]);
    expect(paginas[0]?.getAttribute('alt')).toBe('Absolute Batman - Capítulo 02');
    expect(pagina.querySelectorAll('app-pdf-viewer')).toHaveLength(0);
  });

  it('muestra "Cargando capítulo…" mientras llega el cómic', async () => {
    dobles.repositorio.getById.mockReturnValue(NEVER);

    const pagina = await leer('initial-d', 1);

    expect(texto(pagina.querySelector('[role="status"]'))).toBe('Cargando capítulo…');
  });

  it('DET-05 si el cómic no existe muestra "Cómic no encontrado." y el enlace al catálogo', async () => {
    dobles.repositorio.getById.mockReturnValue(
      throwError(() => new ApiError('Cómic no encontrado.', 404)),
    );

    const pagina = await leer('no-existe', 1);
    const alerta = pagina.querySelector('[role="alert"]');

    expect(texto(alerta?.querySelector('p'))).toBe('Cómic no encontrado.');
    expect(alerta?.querySelectorAll('button')).toHaveLength(0);
    expect(alerta?.querySelector('a')?.getAttribute('href')).toBe('/catalogo');
  });

  it('con un error del servidor "Reintentar" vuelve a pedir el cómic', async () => {
    dobles.repositorio.getById.mockReturnValueOnce(
      throwError(() => new ApiError('No se pudo conectar con el servidor.', 0)),
    );
    dobles.repositorio.getById.mockReturnValue(of(comicCompartido('initial-d')));
    const pagina = await leer('initial-d', 1);

    (pagina.querySelector('[role="alert"] button') as HTMLButtonElement).click();
    harness.detectChanges();

    expect(dobles.repositorio.getById).toHaveBeenCalledTimes(2);
    expect(texto(pagina.querySelector('.current'))).toBe('Capítulo 01');
  });

  describe('(caja blanca) casos que la plantilla no alcanza', () => {
    it('sin :id ni :chapter no entra a ninguna sala y no encuentra el capítulo', async () => {
      dobles.repositorio.getById.mockReturnValue(of(comicCompartido('initial-d')));

      const lector = await harness.navigateByUrl('/lector-sin-parametros', Reader);
      harness.detectChanges();

      expect(dobles.repositorio.getById).toHaveBeenCalledWith('');
      expect(dobles.sala.join).not.toHaveBeenCalled();
      expect(lector.chapter()).toBeUndefined();
      expect(lector.previous()).toBeUndefined();
      expect(lector.next()).toBeUndefined();
    });

    it('sin cómic cargado todavía no hay capítulo anterior ni siguiente', async () => {
      dobles.repositorio.getById.mockReturnValue(NEVER);

      const lector = await harness.navigateByUrl('/comics/initial-d/leer/2', Reader);

      expect(lector.previous()).toBeUndefined();
      expect(lector.next()).toBeUndefined();
    });
  });

  // Defecto KAN-93: "anterior" y "siguiente" siguen el orden guardado y no el número del capítulo.
  it.failing(
    'LEC-02 con capítulos guardados como 3, 1, 2 el capítulo 1 no tiene "Anterior"',
    async () => {
      dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('desordenado'))));

      const pagina = await leer('desordenado', 1);

      expect(enlace(pagina, 'Anterior')).toBeUndefined();
      expect(enlace(pagina, 'Siguiente')?.getAttribute('href')).toBe('/comics/desordenado/leer/2');
    },
  );
});
