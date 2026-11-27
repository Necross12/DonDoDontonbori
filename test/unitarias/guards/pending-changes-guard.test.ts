import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import {
  PendingChanges,
  pendingChangesGuard,
} from '../../../src/app/shared/guards/pending-changes-guard';
import { Confirm } from '../../../src/app/shared/services/confirm/confirm';

describe('pendingChangesGuard', () => {
  const confirm = { ask: jest.fn<Promise<boolean>, [string]>() };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: Confirm, useValue: confirm }] });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  function salir(hayCambios: boolean) {
    const componente: PendingChanges = { hasPendingChanges: () => hayCambios };
    const ruta = {} as ActivatedRouteSnapshot;
    const estado = {} as RouterStateSnapshot;

    return TestBed.runInInjectionContext(() =>
      pendingChangesGuard(componente, ruta, estado, estado),
    );
  }

  it('deja salir sin preguntar cuando no hay cambios', () => {
    expect(salir(false)).toBe(true);
    expect(confirm.ask).not.toHaveBeenCalled();
  });

  it('pregunta y respeta la respuesta cuando hay cambios', async () => {
    confirm.ask.mockResolvedValue(false);

    await expect(salir(true)).resolves.toBe(false);
    expect(confirm.ask).toHaveBeenCalledWith(
      'Tienes cambios sin guardar. ¿Deseas salir sin guardarlos?',
    );
  });
});
