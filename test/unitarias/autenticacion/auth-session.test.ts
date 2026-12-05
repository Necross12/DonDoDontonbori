import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { errorInterceptor } from '../../../src/app/shared/api/error-interceptor';
import { AuthLoginResponse, AuthUserDto } from '../../../src/app/shared/api/auth.dto';
import { Auth } from '../../../src/app/shared/services/auth/auth';
import { Role, Session } from '../../../src/app/shared/services/session';
import { environment } from '../../../src/environments/environment';

const usuario: AuthUserDto = {
  id: 'reader-1',
  name: 'Lector de prueba',
  email: 'lector@example.test',
  role: 'reader',
};

const respuestaLogin: AuthLoginResponse = {
  success: true,
  token: 'token-valido',
  user: usuario,
};

describe('Auth y Session', () => {
  let auth: Auth;
  let session: Session;
  let http: HttpTestingController;
  const router = {
    url: '/catalogo',
    navigate: jest.fn().mockResolvedValue(true),
    navigateByUrl: jest.fn().mockResolvedValue(true),
  };
  let almacenamiento: Record<string, string>;
  let descriptorLocalStorage: PropertyDescriptor | undefined;

  beforeEach(() => {
    almacenamiento = {};
    descriptorLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: jest.fn((key: string) => almacenamiento[key] ?? null),
        setItem: jest.fn((key: string, value: string) => {
          almacenamiento[key] = value;
        }),
        removeItem: jest.fn((key: string) => {
          delete almacenamiento[key];
        }),
      },
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        Auth,
        Session,
        { provide: Router, useValue: router },
      ],
    });
    auth = TestBed.inject(Auth);
    session = TestBed.inject(Session);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    jest.clearAllMocks();
    if (descriptorLocalStorage)
      Object.defineProperty(globalThis, 'localStorage', descriptorLocalStorage);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });

  it('login exitoso guarda el token y los datos del usuario', () => {
    let recibido: AuthUserDto | undefined;

    auth.login({ email: usuario.email, password: 'Secreta123' }).subscribe((user) => {
      recibido = user;
    });
    const request = http.expectOne(`${environment.authUrl}/auth/login`);
    request.flush(respuestaLogin);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: usuario.email, password: 'Secreta123' });
    expect(recibido).toEqual(usuario);
    expect(session.token()).toBe('token-valido');
    expect(session.user()).toEqual(usuario);
    expect(session.isLoggedIn()).toBe(true);
    expect(almacenamiento['dondo.token']).toBe('token-valido');
  });

  it('login fallido expone el error y no inicia una sesión', () => {
    let fallo: Error | undefined;

    auth.login({ email: usuario.email, password: 'incorrecta' }).subscribe({
      error: (error: Error) => (fallo = error),
    });
    http
      .expectOne(`${environment.authUrl}/auth/login`)
      .flush({ message: 'Credenciales inválidas.' }, { status: 401, statusText: 'Unauthorized' });

    expect(fallo?.message).toBe('Credenciales inválidas.');
    expect(session.isLoggedIn()).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it.each([
    ['Google', () => auth.loginWithGoogle('id-token'), '/auth/google', { idToken: 'id-token' }],
    [
      'registro',
      () => auth.register({ name: usuario.name, email: usuario.email, password: 'Secreta123' }),
      '/auth/register',
      { name: usuario.name, email: usuario.email, password: 'Secreta123' },
    ],
  ])('%s guarda la sesión recibida del servidor', (_name, execute, path, body) => {
    execute().subscribe();
    const request = http.expectOne(`${environment.authUrl}${path}`);
    request.flush(respuestaLogin);

    expect(request.request.body).toEqual(body);
    expect(session.token()).toBe('token-valido');
    expect(session.role()).toBe('reader');
  });

  it('logout confirmado invalida la sesión local y navega al inicio', async () => {
    session.setSession('token-valido', usuario);

    const logout = auth.logout();
    const request = http.expectOne(`${environment.authUrl}/auth/logout`);
    request.flush({ success: true });

    await expect(logout).resolves.toBe(true);
    expect(session.token()).toBe('');
    expect(session.role()).toBe('visitor');
    expect(session.user()).toBeNull();
    expect(almacenamiento['dondo.token']).toBeUndefined();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('logout limpia la sesión aunque el endpoint falle', async () => {
    session.setSession('token-valido', usuario);

    const logout = auth.logout();
    http
      .expectOne(`${environment.authUrl}/auth/logout`)
      .flush({ message: 'No disponible.' }, { status: 500, statusText: 'Server Error' });

    await expect(logout).resolves.toBe(true);
    expect(session.isLoggedIn()).toBe(false);
    expect(almacenamiento['dondo.token']).toBeUndefined();
  });

  it('logout de visitante no llama al servidor y aun así navega al inicio', async () => {
    await expect(auth.logout()).resolves.toBe(true);

    http.expectNone(`${environment.authUrl}/auth/logout`);
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('goAfterAuth conserva el returnUrl y usa el rol para elegir la ruta por defecto', async () => {
    await expect(auth.goAfterAuth(usuario, '/favoritos')).resolves.toBe(true);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/favoritos');

    router.navigateByUrl.mockClear();
    const publisher: AuthUserDto = { ...usuario, role: 'publisher' };
    await auth.goAfterAuth(publisher, null);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/panel');
    expect(session.token()).toBe('local-session');
  });

  it('restaura token y usuario desde la sesión persistida', async () => {
    session.setSession('persistido', usuario);

    const restore = auth.restoreSession();
    const request = http.expectOne(`${environment.authUrl}/auth/me`);
    expect(request.request.method).toBe('GET');
    request.flush({ success: true, user: usuario });
    await restore;

    expect(session.token()).toBe('persistido');
    expect(session.user()).toEqual(usuario);
    expect(session.isLoggedIn()).toBe(true);
  });

  it('sin token persistido no consulta al servidor', async () => {
    await auth.restoreSession();

    http.expectNone(`${environment.authUrl}/auth/me`);
    expect(session.isLoggedIn()).toBe(false);
  });

  it('un token vencido limpia la sesión y publica el aviso de expiración', async () => {
    session.setSession('vencido', usuario);

    const restore = auth.restoreSession();
    http
      .expectOne(`${environment.authUrl}/auth/me`)
      .flush({ message: 'Token vencido.' }, { status: 401, statusText: 'Unauthorized' });
    await restore;

    expect(session.isLoggedIn()).toBe(false);
    expect(session.expiredNotice()).toBe(true);
    expect(almacenamiento['dondo.token']).toBeUndefined();
  });

  it('Session.login normaliza visitor a reader y logout deja la sesión expirada', () => {
    session.login('visitor' satisfies Role, 'Invitado de prueba');

    expect(session.role()).toBe('reader');
    expect(session.userName()).toBe('Invitado de prueba');
    expect(session.isLoggedIn()).toBe(true);
    expect(session.expired()).toBe(false);

    session.logout();

    expect(session.expired()).toBe(true);
  });

  it('Session permite leer desde una nueva instancia el token persistido', () => {
    session.setSession('token-persistido', usuario);

    expect(new Session().readStoredToken()).toBe('token-persistido');
  });
});
