import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { ApiError } from '../../../src/app/shared/api/api-error';
import { ComicInput } from '../../../src/app/shared/api/comic.dto';
import { ComicRepository } from '../../../src/app/shared/repositories/comic-repository';
import { ComicStore } from '../../../src/app/shared/services/comic-store';
import { Realtime } from '../../../src/app/shared/services/realtime/realtime';
import { COMICS, makeComic } from './helpers';

// El mapper no es el objetivo de estas pruebas: se devuelve el DTO tal cual.
jest.mock('../../../src/app/shared/api/comic.mapper', () => ({
  toComic: (dto: unknown) => dto,
}));

describe('ComicStore', () => {
  let store: ComicStore;
  let repo: { getAll: jest.Mock; create: jest.Mock; update: jest.Mock; remove: jest.Mock };
  let events: Record<string, Subject<unknown>>;
  let reconnected$: Subject<void>;

  beforeEach(() => {
    events = {
      'comic:created': new Subject(),
      'comic:updated': new Subject(),
      'comic:deleted': new Subject(),
    };
    reconnected$ = new Subject<void>();
    repo = {
      getAll: jest.fn(() => of(COMICS)),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ComicRepository, useValue: repo },
        {
          provide: Realtime,
          useValue: {
            on: (event: string) => events[event].asObservable(),
            reconnected$: reconnected$.asObservable(),
          },
        },
      ],
    });
    store = TestBed.inject(ComicStore);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    jest.clearAllMocks();
  });

  describe('load', () => {
    test('estado inicial: idle, sin cómics y isLoading en true', () => {
      expect(store.status()).toBe('idle');
      expect(store.comics()).toEqual([]);
      expect(store.isLoading()).toBe(true);
    });

    test('éxito: guarda la lista y pasa a loaded', () => {
      store.load();

      expect(store.comics()).toEqual(COMICS);
      expect(store.status()).toBe('loaded');
      expect(store.isLoading()).toBe(false);
      expect(store.error()).toBeNull();
    });

    test('error: guarda el error y pasa a error', () => {
      const apiError = { status: 500 } as unknown as ApiError;
      repo.getAll.mockReturnValue(throwError(() => apiError));

      store.load();

      expect(store.status()).toBe('error');
      expect(store.error()).toBe(apiError);
      expect(store.comics()).toEqual([]);
    });

    test('no vuelve a pedir la lista si ya está cargada', () => {
      store.load();
      store.load();

      expect(repo.getAll).toHaveBeenCalledTimes(1);
    });

    test('no vuelve a pedir la lista mientras está cargando', () => {
      repo.getAll.mockReturnValue(new Subject());

      store.load();
      store.load();

      expect(repo.getAll).toHaveBeenCalledTimes(1);
      expect(store.status()).toBe('loading');
    });

    test('load(true) fuerza una nueva petición', () => {
      store.load();
      store.load(true);

      expect(repo.getAll).toHaveBeenCalledTimes(2);
    });
  });

  describe('create / update / remove', () => {
    beforeEach(() => store.load());

    test('create agrega el cómic a la lista', async () => {
      const created = makeComic({ id: 'c9', title: 'Nuevo' });
      repo.create.mockReturnValue(of(created));

      const result = await store.create('c9', {} as ComicInput);

      expect(result).toBe(created);
      expect(store.comics()).toHaveLength(COMICS.length + 1);
      expect(repo.create).toHaveBeenCalledWith('c9', {});
    });

    test('create de un id existente no duplica', async () => {
      repo.create.mockReturnValue(of(makeComic({ id: 'c1', title: 'Repetido' })));

      await store.create('c1', {} as ComicInput);

      expect(store.comics()).toHaveLength(COMICS.length);
    });

    test('update reemplaza el cómic con el mismo id', async () => {
      repo.update.mockReturnValue(of(makeComic({ id: 'c2', title: 'Editado' })));

      await store.update('c2', {} as ComicInput);

      expect(store.comics().find((c) => c.id === 'c2')?.title).toBe('Editado');
      expect(store.comics()).toHaveLength(COMICS.length);
    });

    test('remove elimina el cómic de la lista', async () => {
      repo.remove.mockReturnValue(of(undefined));

      await store.remove('c3');

      expect(store.comics().map((c) => c.id)).toEqual(['c1', 'c2', 'c4']);
    });

    test('si el repositorio falla, la lista no cambia', async () => {
      repo.remove.mockReturnValue(throwError(() => new Error('fallo')));

      await expect(store.remove('c3')).rejects.toThrow('fallo');

      expect(store.comics()).toHaveLength(COMICS.length);
    });
  });

  describe('eventos en tiempo real', () => {
    beforeEach(() => store.load());

    test('comic:created agrega un cómic', () => {
      events['comic:created'].next({ comic: makeComic({ id: 'c9' }) });

      expect(store.comics().map((c) => c.id)).toContain('c9');
    });

    test('comic:updated reemplaza un cómic', () => {
      events['comic:updated'].next({ comic: makeComic({ id: 'c1', title: 'Actualizado' }) });

      expect(store.comics().find((c) => c.id === 'c1')?.title).toBe('Actualizado');
    });

    test('comic:deleted elimina un cómic', () => {
      events['comic:deleted'].next({ id: 'c4' });

      expect(store.comics().map((c) => c.id)).not.toContain('c4');
    });

    test.each([[null], [undefined], [{}], [{ comic: {} }], ['texto']])(
      'ignora payload inválido %j',
      (payload) => {
        events['comic:created'].next(payload);
        events['comic:deleted'].next(payload);

        expect(store.comics()).toHaveLength(COMICS.length);
      },
    );
  });

  describe('reconexión', () => {
    test('vuelve a pedir la lista si ya estaba cargada', () => {
      store.load();
      repo.getAll.mockClear();

      reconnected$.next();

      expect(repo.getAll).toHaveBeenCalledTimes(1);
    });

    test('no hace nada si la lista nunca se cargó', () => {
      reconnected$.next();

      expect(repo.getAll).not.toHaveBeenCalled();
    });

    test('si el refresh falla, conserva la lista actual', () => {
      store.load();
      repo.getAll.mockReturnValue(throwError(() => new Error('sin red')));

      reconnected$.next();

      expect(store.comics()).toEqual(COMICS);
      expect(store.status()).toBe('loaded');
    });
  });
});
