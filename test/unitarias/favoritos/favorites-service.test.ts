import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../src/environments/environment';
import { FavoritesServices } from '../../../src/app/shared/services/favorites-services';
import { Session } from '../../../src/app/shared/services/session';
import { Toast } from '../../../src/app/shared/services/toast/toast';

const url = `${environment.authUrl}/favorites`;

describe('FavoritesServices', () => {
  // El token es una señal para que el servicio reaccione al iniciar y cerrar sesión.
  const token = signal('');
  const session = { token, isLoggedIn: jest.fn(() => token() !== '') };
  const toast = { show: jest.fn() };
  let service: FavoritesServices;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Session, useValue: session },
        { provide: Toast, useValue: toast },
      ],
    });
    service = TestBed.inject(FavoritesServices);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });

  afterEach(() => {
    http.verify();
    jest.clearAllMocks();
    token.set('');
  });

  function iniciarSesion(): void {
    token.set('token-de-prueba');
    TestBed.tick();
  }

  // Inicia sesión y responde la carga inicial con los ids dados
  function conFavoritos(...ids: string[]): void {
    iniciarSesion();
    http.expectOne({ method: 'GET', url }).flush(ids.map((comicId) => ({ comicId })));
  }

  const fallo = { status: 500, statusText: 'Internal Server Error' };

  it('FAV-04: carga los favoritos de la cuenta al iniciar sesión', () => {
    expect(service.ids()).toEqual([]);

    conFavoritos('initial-d');

    expect(service.ids()).toEqual(['initial-d']);
  });

  it('FAV-04: vacía la lista al cerrar sesión', () => {
    conFavoritos('initial-d');

    token.set('');
    TestBed.tick();

    expect(service.ids()).toEqual([]);
  });

  it('FAV-01: agrega el favorito y lo guarda en la API', () => {
    conFavoritos();

    service.add('initial-d');

    http.expectOne({ method: 'POST', url: `${url}/initial-d` }).flush({});
    expect(service.ids()).toEqual(['initial-d']);
  });

  it('FAV-03: no duplica un favorito que ya está', () => {
    conFavoritos('initial-d');

    service.add('initial-d');

    http.expectNone(`${url}/initial-d`);
    expect(service.ids()).toEqual(['initial-d']);
  });

  it('FAV-07: quita el favorito y conserva los demás', () => {
    conFavoritos('initial-d', 'absolute-batman');

    service.remove('initial-d');

    http.expectOne({ method: 'DELETE', url: `${url}/initial-d` }).flush({});
    expect(service.ids()).toEqual(['absolute-batman']);
  });

  it('FAV-08: quitar un cómic que no es favorito no cambia nada', () => {
    conFavoritos('initial-d');

    service.remove('absolute-batman');

    http.expectNone(`${url}/absolute-batman`);
    expect(service.ids()).toEqual(['initial-d']);
  });

  it('toggle agrega, quita y devuelve el nuevo estado', () => {
    conFavoritos();

    expect(service.toggle('initial-d')).toBe(true);
    http.expectOne({ method: 'POST', url: `${url}/initial-d` }).flush({});

    expect(service.toggle('initial-d')).toBe(false);
    http.expectOne({ method: 'DELETE', url: `${url}/initial-d` }).flush({});
    expect(service.isFavorite('initial-d')).toBe(false);
  });

  it('avisa si no se pueden cargar los favoritos', () => {
    iniciarSesion();

    http.expectOne({ method: 'GET', url }).flush({}, fallo);

    expect(toast.show).toHaveBeenCalledWith('No se pudieron cargar tus favoritos.', 'error');
  });

  it('deshace el cambio y avisa si la API no guarda el favorito', () => {
    conFavoritos();

    service.add('initial-d');
    http.expectOne(`${url}/initial-d`).flush({}, fallo);

    expect(service.ids()).toEqual([]);
    expect(toast.show).toHaveBeenCalledWith('No se pudo guardar el favorito.', 'error');
  });

  it('deshace el cambio y avisa si la API no quita el favorito', () => {
    conFavoritos('initial-d');

    service.remove('initial-d');
    http.expectOne(`${url}/initial-d`).flush({}, fallo);

    expect(service.ids()).toEqual(['initial-d']);
    expect(toast.show).toHaveBeenCalledWith('No se pudo quitar el favorito.', 'error');
  });
});
