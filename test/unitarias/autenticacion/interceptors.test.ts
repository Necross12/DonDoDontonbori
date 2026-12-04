import { HttpClient, HttpRequest, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { errorInterceptor } from '../../../src/app/shared/api/error-interceptor';
import { ApiError } from '../../../src/app/shared/api/api-error';
import { authInterceptor } from '../../../src/app/interceptors/auth-interceptor';
import { Session } from '../../../src/app/shared/services/session';
import { environment } from '../../../src/environments/environment';
import { throwError } from 'rxjs';

describe('Interceptors HTTP', () => {
  let session: Session;
  let http: HttpTestingController;
  const router = {
    url: '/panel/comics',
    navigate: jest.fn().mockResolvedValue(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        Session,
        { provide: Router, useValue: router },
      ],
    });
    session = TestBed.inject(Session);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    jest.clearAllMocks();
  });

  it('agrega Bearer token a las peticiones de la API propia', () => {
    session.token.set('token-abc');
    TestBed.inject(HttpClient).get(`${environment.authUrl}/comics`).subscribe();
    const request = http.expectOne(`${environment.authUrl}/comics`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-abc');
    request.flush({});
  });

  it('no agrega Authorization a una petición externa', () => {
    session.token.set('token-abc');

    TestBed.inject(HttpClient).get('https://externo.example.test/data').subscribe();
    const request = http.expectOne('https://externo.example.test/data');

    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
  });

  it('un 401 limpia la sesión y redirige al login con la URL de retorno', () => {
    session.setSession('token-expirado', {
      id: 'reader-1',
      name: 'Lector',
      email: 'lector@example.test',
      role: 'reader',
    });
    let fallo: unknown;

    TestBed.inject(HttpClient)
      .get(`${environment.authUrl}/favoritos`)
      .subscribe({ error: (error: unknown) => (fallo = error) });
    http
      .expectOne(`${environment.authUrl}/favoritos`)
      .flush({ message: 'Sesión expirada.' }, { status: 401, statusText: 'Unauthorized' });

    expect(fallo).toBeInstanceOf(ApiError);
    expect(session.isLoggedIn()).toBe(false);
    expect(session.expiredNotice()).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/panel/comics' },
    });
  });

  it('un 403 se expone como ApiError sin cerrar sesión ni redirigir', () => {
    session.setSession('token-activo', {
      id: 'reader-1',
      name: 'Lector',
      email: 'lector@example.test',
      role: 'reader',
    });
    let fallo: unknown;

    TestBed.inject(HttpClient)
      .get(`${environment.authUrl}/admin`)
      .subscribe({ error: (error: unknown) => (fallo = error) });
    http
      .expectOne(`${environment.authUrl}/admin`)
      .flush({ message: 'Acceso denegado.' }, { status: 403, statusText: 'Forbidden' });

    expect(fallo).toMatchObject({ status: 403, message: 'Acceso denegado.' });
    expect(session.isLoggedIn()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('401 de login se devuelve como error sin provocar otra redirección', () => {
    let fallo: unknown;

    TestBed.inject(HttpClient)
      .post(`${environment.authUrl}/auth/login`, {})
      .subscribe({ error: (error: unknown) => (fallo = error) });
    http
      .expectOne(`${environment.authUrl}/auth/login`)
      .flush({ message: 'Credenciales inválidas.' }, { status: 401, statusText: 'Unauthorized' });

    expect(fallo).toBeInstanceOf(ApiError);
    expect(session.expiredNotice()).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('los errores no HTTP se propagan sin convertirse en ApiError', () => {
    const error = new Error('fallo local');
    let fallo: unknown;

    TestBed.runInInjectionContext(() =>
      errorInterceptor(new HttpRequest('GET', '/test'), () => throwError(() => error)).subscribe({
        error: (caught: unknown) => (fallo = caught),
      }),
    );

    expect(fallo).toBe(error);
  });
});
