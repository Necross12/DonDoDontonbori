import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Favorites } from '../../../src/app/pages/comics/favorites/favorites';
import { ComicStore } from '../../../src/app/shared/services/comic-store';
import { FavoritesServices } from '../../../src/app/shared/services/favorites-services';
import { SearchServices } from '../../../src/app/shared/services/search-services';

interface Vista {
  items: { id: string }[];
  page: number;
  total: number;
}
interface PaginaFavoritos {
  view: () => Vista;
  page: WritableSignal<number>;
}

describe('Página de favoritos (FAV-05)', () => {
  const comics = signal(['1', '2', '3', '4', '5', '6'].map((id) => ({ id })));
  const favoritos = new Set<string>();
  const text = signal('');
  const store = { comics, load: jest.fn() };

  beforeEach(() => {
    favoritos.clear();
    text.set('');
    store.load.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: ComicStore, useValue: store },
        { provide: FavoritesServices, useValue: { isFavorite: (id: string) => favoritos.has(id) } },
        {
          provide: SearchServices,
          useValue: { criterion: signal('title'), text, apply: (lista: unknown[]) => lista },
        },
      ],
    });
  });

  const crear = () =>
    TestBed.runInInjectionContext(() => new Favorites()) as unknown as PaginaFavoritos;

  it('carga los cómics al crearse', () => {
    crear();

    expect(store.load).toHaveBeenCalledTimes(1);
  });

  it('lista solo los cómics favoritos', () => {
    favoritos.add('2').add('5');

    expect(
      crear()
        .view()
        .items.map((c) => c.id),
    ).toEqual(['2', '5']);
  });

  it('queda vacía sin favoritos', () => {
    expect(crear().view().total).toBe(0);
  });

  it('vuelve a la página 1 al cambiar la búsqueda', () => {
    ['1', '2', '3', '4', '5', '6'].forEach((id) => favoritos.add(id));
    const pagina = crear();
    pagina.page.set(2);
    expect(pagina.view().page).toBe(2);

    text.set('batman');

    expect(pagina.view().page).toBe(1);
  });
});
