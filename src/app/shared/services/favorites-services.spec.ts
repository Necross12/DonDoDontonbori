import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { FavoritesServices } from './favorites-services';
import { Session } from './session';
import { Toast } from './toast/toast';

const url = `${environment.authUrl}/favorites`;
const addedAt = '2026-11-24T00:00:00.000Z';

describe('FavoritesServices', () => {
  let service: FavoritesServices;
  let session: Session;
  let http: HttpTestingController;

  // Inicia sesión y responde la carga inicial con los ids dados
  function logIn(ids: string[] = []): void {
    session.login('reader', 'Lector');
    TestBed.tick();
    http.expectOne({ method: 'GET', url }).flush(ids.map((comicId) => ({ comicId, addedAt })));
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FavoritesServices);
    session = TestBed.inject(Session);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });

  afterEach(() => http.verify());

  it('no pide favoritos sin sesión', () => {
    http.expectNone(url);
    expect(service.ids()).toEqual([]);
  });

  it('carga los favoritos de la cuenta al iniciar sesión', () => {
    logIn(['initial-d']);

    expect(service.ids()).toEqual(['initial-d']);
  });

  it('los vacía al cerrar sesión', () => {
    logIn(['initial-d']);

    session.logout();
    TestBed.tick();

    expect(service.ids()).toEqual([]);
  });

  it('guarda en la API el favorito agregado', () => {
    logIn();

    service.add('initial-d');

    http.expectOne({ method: 'POST', url: `${url}/initial-d` }).flush({});
    expect(service.isFavorite('initial-d')).toBe(true);
  });

  it('borra en la API el favorito quitado', () => {
    logIn(['initial-d']);

    service.remove('initial-d');

    http.expectOne({ method: 'DELETE', url: `${url}/initial-d` }).flush({});
    expect(service.isFavorite('initial-d')).toBe(false);
  });

  it('deshace el cambio y avisa si la API no lo guarda', () => {
    logIn();

    service.add('initial-d');
    http
      .expectOne(`${url}/initial-d`)
      .flush({}, { status: 500, statusText: 'Internal Server Error' });

    expect(service.isFavorite('initial-d')).toBe(false);
    expect(TestBed.inject(Toast).messages()[0]?.type).toBe('error');
  });

  it('deshace el cambio y avisa si la API no lo borra', () => {
    logIn(['initial-d']);

    service.remove('initial-d');
    http
      .expectOne(`${url}/initial-d`)
      .flush({}, { status: 500, statusText: 'Internal Server Error' });

    expect(service.isFavorite('initial-d')).toBe(true);
    expect(TestBed.inject(Toast).messages()[0]?.type).toBe('error');
  });
});
