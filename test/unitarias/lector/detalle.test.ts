/*
Página de detalle del cómic (src/app/pages/comics/detail/) con su plantilla real y la de sus
componentes (chapter-item, data-state, heart, viewers). Se navega con RouterTestingHarness a
/comics/:id, así que la ruta, los enlaces y el ciclo de vida son los mismos que en la app.

Dobles de prueba (apoyo.ts): ComicRepository (respuesta de la API), Room, Realtime y Toast.
Datos: datos/comics-dto.json.

Las pruebas con it.failing documentan defectos abiertos: pasan mientras el defecto siga y
avisan (fallan) cuando se corrija, para quitar el .failing y dejarlas como regresión.
*/
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { NEVER, of, throwError } from 'rxjs';
import { Detail } from '../../../src/app/pages/comics/detail/detail';
import { ApiError } from '../../../src/app/shared/api/api-error';
import { toComic } from '../../../src/app/shared/api/comic.mapper';
import { crearDobles, dtoDePrueba, texto, usarPlantillasReales } from './apoyo';

type Dobles = ReturnType<typeof crearDobles>;

describe('Detalle del cómic', () => {
  let dobles: Dobles;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    dobles = crearDobles();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'comics/:id', component: Detail },
          { path: 'comics/:id/leer/:chapter', children: [] },
          { path: 'catalogo', children: [] },
          // Solo para caja blanca: la misma página en una ruta sin :id
          { path: 'detalle-sin-id', component: Detail },
        ]),
        ...dobles.providers,
      ],
    });
    usarPlantillasReales();
    harness = await RouterTestingHarness.create();
  });

  const abrir = async (id: string): Promise<HTMLElement> => {
    await harness.navigateByUrl(`/comics/${id}`, Detail);
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  };

  const capitulos = (pagina: HTMLElement) =>
    Array.from(pagina.querySelectorAll('app-chapter-item .label')).map((label) => texto(label));

  const dato = (pagina: HTMLElement, titulo: string) => {
    const terminos = Array.from(pagina.querySelectorAll('dt'));
    return texto(terminos.find((dt) => texto(dt) === titulo)?.nextElementSibling);
  };

  describe('cómic existente (DET-01)', () => {
    let pagina: HTMLElement;

    beforeEach(async () => {
      dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));
      pagina = await abrir('absolute-batman');
    });

    it('DET-01 pide el cómic de la ruta y entra a su sala de tiempo real', () => {
      expect(dobles.repositorio.getById).toHaveBeenCalledWith('absolute-batman');
      expect(dobles.sala.join).toHaveBeenCalledWith('absolute-batman');
    });

    it('DET-01 muestra la portada, el título y la sinopsis', () => {
      const portada = pagina.querySelector('img.cover');

      expect(portada?.getAttribute('src')).toBe(
        '/comics/absolute-batman/cover/absolute-batman.jpg',
      );
      expect(portada?.getAttribute('alt')).toBe('Portada de Absolute Batman');
      expect(texto(pagina.querySelector('h1'))).toBe('Absolute Batman');
      expect(texto(pagina.querySelector('.description'))).toContain('Gotham');
    });

    it('DET-01 muestra estado, editorial, escritor, dibujante y géneros (en singular o plural)', () => {
      expect(dato(pagina, 'Estado')).toBe('En publicación');
      expect(dato(pagina, 'Editorial')).toBe('DC Comics');
      expect(dato(pagina, 'Escritor')).toBe('Scott Snyder');
      expect(dato(pagina, 'Dibujante')).toBe('Nick Dragotta');
      expect(dato(pagina, 'Géneros')).toBe('Superhéroes, Acción, Crimen');
    });

    it('DET-01 lista los capítulos con un enlace al lector de cada uno', () => {
      const enlaces = Array.from(pagina.querySelectorAll('app-chapter-item a'));

      expect(capitulos(pagina)).toEqual(['Capítulo 01', 'Capítulo 02']);
      expect(enlaces.map((a) => a.getAttribute('href'))).toEqual([
        '/comics/absolute-batman/leer/1',
        '/comics/absolute-batman/leer/2',
      ]);
    });

    it('DET-01 el enlace "Volver a la lista" lleva al catálogo', () => {
      const volver = Array.from(pagina.querySelectorAll('a')).find(
        (a) => texto(a) === 'Volver a la lista',
      );

      expect(volver?.getAttribute('href')).toBe('/catalogo');
    });

    it('sale de la sala de tiempo real al cerrar el detalle', async () => {
      await harness.navigateByUrl('/catalogo');

      expect(dobles.sala.leave).toHaveBeenCalledTimes(1);
    });
  });

  it('DET-01 con varias personas y un género usa "Escritores", "Dibujantes" y "Género"', async () => {
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('variosAutores'))));

    const pagina = await abrir('varios-autores');

    expect(dato(pagina, 'Escritores')).toBe('Ana, Beto');
    expect(dato(pagina, 'Dibujantes')).toBe('Carla, Dani');
    expect(dato(pagina, 'Género')).toBe('Aventura');
    expect(dato(pagina, 'Estado')).toBe('Finalizado');
  });

  it('DET-04 un cómic con 0 capítulos muestra el estado vacío, sin error', async () => {
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('sinCapitulos'))));

    const pagina = await abrir('sin-capitulos');

    expect(capitulos(pagina)).toEqual([]);
    expect(texto(pagina.querySelector('.empty'))).toBe('Este cómic todavía no tiene capítulos.');
    expect(pagina.querySelectorAll('[role="alert"]')).toHaveLength(0);
  });

  it('muestra "Cargando cómic…" mientras llega la respuesta', async () => {
    dobles.repositorio.getById.mockReturnValue(NEVER);

    const pagina = await abrir('absolute-batman');

    expect(texto(pagina.querySelector('[role="status"]'))).toBe('Cargando cómic…');
  });

  it('DET-05 si la API responde 404 muestra la página 404', async () => {
    dobles.repositorio.getById.mockReturnValue(
      throwError(() => new ApiError('Cómic no encontrado.', 404)),
    );

    const pagina = await abrir('no-existe');

    expect(texto(pagina.querySelector('h1'))).toBe('404');
    expect(pagina.querySelector('app-not-found')).toBeTruthy();
    expect(pagina.querySelector('a')?.getAttribute('href')).toBe('/catalogo');
  });

  it('con un error del servidor muestra el mensaje y "Reintentar" vuelve a pedir el cómic', async () => {
    dobles.repositorio.getById.mockReturnValueOnce(
      throwError(() => new ApiError('El servidor tuvo un problema.', 500)),
    );
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));
    const pagina = await abrir('absolute-batman');

    expect(texto(pagina.querySelector('[role="alert"] p'))).toBe('El servidor tuvo un problema.');
    (pagina.querySelector('[role="alert"] button') as HTMLButtonElement).click();
    harness.detectChanges();

    expect(dobles.repositorio.getById).toHaveBeenCalledTimes(2);
    expect(texto(pagina.querySelector('h1'))).toBe('Absolute Batman');
  });

  it('un error que no es de la API muestra "Ocurrió un error inesperado."', async () => {
    dobles.repositorio.getById.mockReturnValue(throwError(() => new Error('sin red')));

    const pagina = await abrir('absolute-batman');

    expect(texto(pagina.querySelector('[role="alert"] p'))).toBe('Ocurrió un error inesperado.');
  });

  it('avisa de un capítulo nuevo y vuelve a pedir el cómic', async () => {
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));
    await abrir('absolute-batman');

    dobles.sala.chapterAdded.set({ title: 'Absolute Batman #3' });
    harness.detectChanges();

    expect(dobles.toast.show).toHaveBeenCalledWith(
      'Nuevo capítulo disponible: Absolute Batman #3',
      'info',
    );
    expect(dobles.repositorio.getById).toHaveBeenCalledTimes(2);
  });

  it('vuelve a pedir el cómic al recuperar la conexión en tiempo real', async () => {
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));
    await abrir('absolute-batman');

    dobles.tiempoReal.reconnected$.next();

    expect(dobles.repositorio.getById).toHaveBeenCalledTimes(2);
  });

  describe('cambios en tiempo real hechos por otro usuario', () => {
    beforeEach(() => {
      dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));
    });

    it('refleja al instante una edición del mismo cómic, sin volver a pedirlo', async () => {
      const pagina = await abrir('absolute-batman');

      dobles.tiempoReal.emitir('comic:updated', {
        comic: { ...dtoDePrueba('completo'), title: 'Absolute Batman (editado)' },
      });
      harness.detectChanges();

      expect(texto(pagina.querySelector('h1'))).toBe('Absolute Batman (editado)');
      expect(dobles.repositorio.getById).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['otro cómic', { comic: { ...dtoDePrueba('completo'), id: 'otro', title: 'Otro' } }],
      ['un payload sin cómic', { nada: true }],
      ['un payload nulo', null],
    ])('ignora %s', async (_caso, payload) => {
      const pagina = await abrir('absolute-batman');

      dobles.tiempoReal.emitir('comic:updated', payload);
      harness.detectChanges();

      expect(texto(pagina.querySelector('h1'))).toBe('Absolute Batman');
    });

    it('si eliminan el cómic abierto avisa y regresa al catálogo', async () => {
      await abrir('absolute-batman');

      dobles.tiempoReal.emitir('comic:deleted', { id: 'absolute-batman' });
      await harness.fixture.whenStable();

      expect(dobles.toast.show).toHaveBeenCalledWith('Este cómic fue eliminado.', 'info');
      expect(TestBed.inject(Router).url).toBe('/catalogo');
    });

    it.each([
      ['otro cómic', { id: 'otro' }],
      ['un payload sin id', { comic: 'x' }],
      ['un payload nulo', null],
    ])('no hace nada si se elimina %s', async (_caso, payload) => {
      await abrir('absolute-batman');

      dobles.tiempoReal.emitir('comic:deleted', payload);
      await harness.fixture.whenStable();

      expect(dobles.toast.show).not.toHaveBeenCalledWith('Este cómic fue eliminado.', 'info');
      expect(TestBed.inject(Router).url).toBe('/comics/absolute-batman');
    });
  });

  it('muestra cuántas personas están leyendo el cómic', async () => {
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));
    dobles.sala.viewerCount.set(2);

    const pagina = await abrir('absolute-batman');

    expect(
      pagina.querySelector('app-viewers.viewer-badge [aria-label]')?.getAttribute('aria-label'),
    ).toBe('2 personas leyendo ahora');
  });

  it('(caja blanca) en una ruta sin :id pide el cómic con un id vacío en lugar de fallar', async () => {
    dobles.repositorio.getById.mockReturnValue(
      throwError(() => new ApiError('Cómic no encontrado.', 404)),
    );

    await harness.navigateByUrl('/detalle-sin-id', Detail);

    expect(dobles.repositorio.getById).toHaveBeenCalledWith('');
    expect(dobles.sala.join).toHaveBeenCalledWith('');
  });

  // Defecto KAN-93 (en revisión, no está en main): el detalle muestra los capítulos en el orden
  // guardado. RF-04 / RN-07 piden ordenarlos por número de menor a mayor.
  it.failing('DET-03 capítulos guardados como 3, 1, 2 se muestran como 1, 2, 3', async () => {
    dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('desordenado'))));

    const pagina = await abrir('desordenado');

    expect(capitulos(pagina)).toEqual(['Capítulo 01', 'Capítulo 02', 'Capítulo 03']);
  });

  // Defecto KAN-95: la portada del detalle no tiene manejo de error;
  // en el catálogo (comic-card) sí se avisa con "No se pudo cargar la portada.".
  it.failing(
    'DET-07 si la portada no carga se avisa y el resto del detalle se sigue viendo',
    async () => {
      dobles.repositorio.getById.mockReturnValue(of(toComic(dtoDePrueba('completo'))));
      const pagina = await abrir('absolute-batman');
      const portada = pagina.querySelector('img.cover') as HTMLImageElement;

      const error = portada.ownerDocument.createEvent('Event');
      error.initEvent('error', false, false);
      portada.dispatchEvent(error);
      harness.detectChanges();

      expect(texto(pagina.querySelector('h1'))).toBe('Absolute Batman');
      expect(texto(pagina)).toContain('No se pudo cargar la portada.');
    },
  );
});
