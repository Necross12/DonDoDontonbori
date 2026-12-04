import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { permissionGuard } from '../../../src/app/shared/guards/permission-guard';
import { Role, Session } from '../../../src/app/shared/services/session';
import { casosDeRutas } from './rutas-por-rol';

describe('permissionGuard (NAV-02, NAV-03)', () => {
  const session = { isLoggedIn: jest.fn<boolean, []>(), role: jest.fn<Role, []>() };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Session, useValue: session }],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  function entrar(rol: Role, ruta: string, data: { roles?: Role[] }): string {
    session.isLoggedIn.mockReturnValue(rol !== 'visitor');
    session.role.mockReturnValue(rol);

    const resultado = TestBed.runInInjectionContext(() =>
      permissionGuard(
        { data } as unknown as ActivatedRouteSnapshot,
        { url: ruta } as RouterStateSnapshot,
      ),
    );

    return resultado instanceof UrlTree
      ? TestBed.inject(Router).serializeUrl(resultado)
      : 'permitido';
  }

  it.each(casosDeRutas('permission'))(
    '$caso: $rol en $ruta → $destino',
    ({ rol, ruta, roles, destino }) => {
      expect(entrar(rol, ruta, { roles })).toBe(destino);
    },
  );

  it('permite cualquier sesión cuando la ruta no declara roles', () => {
    expect(entrar('reader', '/favoritos', {})).toBe('permitido');
  });

  it('deja pasar a un usuario autenticado con rol permitido', () => {
    expect(entrar('publisher', '/panel/comics/nuevo', { roles: ['publisher', 'admin'] })).toBe(
      'permitido',
    );
  });

  it('no deja pasar a un visitante aunque el rol visitor figure entre los permitidos', () => {
    expect(entrar('visitor', '/panel', { roles: ['visitor'] })).toBe('/login?returnUrl=%2Fpanel');
  });

  it('no deja pasar a una sesión autenticada con un rol no permitido', () => {
    expect(entrar('reader', '/panel', { roles: ['publisher', 'admin'] })).toBe('/acceso-denegado');
  });
});
