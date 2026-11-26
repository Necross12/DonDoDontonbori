import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { guestGuard } from '../../../src/app/shared/guards/guest-guard';
import { Role, Session } from '../../../src/app/shared/services/session';
import { casosDeRutas } from '../config/rutas-por-rol';

describe('guestGuard (NAV-04)', () => {
  const session = { isLoggedIn: jest.fn<boolean, []>(), role: jest.fn<Role, []>() };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Session, useValue: session }],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it.each(casosDeRutas('guest'))('$caso: $rol en $ruta → $destino', ({ rol, ruta, destino }) => {
    session.isLoggedIn.mockReturnValue(rol !== 'visitor');
    session.role.mockReturnValue(rol);

    const resultado = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, { url: ruta } as RouterStateSnapshot),
    );

    const obtenido =
      resultado instanceof UrlTree ? TestBed.inject(Router).serializeUrl(resultado) : 'permitido';
    expect(obtenido).toBe(destino);
  });
});
