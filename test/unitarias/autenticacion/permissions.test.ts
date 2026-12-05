import { TestBed } from '@angular/core/testing';
import type { Comic } from '../../../src/app/shared/models/comic';
import { Permissions } from '../../../src/app/shared/services/permissions';
import { Session } from '../../../src/app/shared/services/session';

describe('Permissions.canManageComic', () => {
  let permissions: Permissions;
  let session: Session;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [Permissions, Session] });
    permissions = TestBed.inject(Permissions);
    session = TestBed.inject(Session);
  });

  function iniciarSesion(role: 'reader' | 'publisher' | 'admin', id = 'user-1'): void {
    session.setSession('token-activo', {
      id,
      name: 'Usuario de prueba',
      email: 'usuario@example.test',
      role,
    });
  }

  it('permite al administrador administrar cualquier cómic', () => {
    iniciarSesion('admin');

    expect(permissions.canManageComic({ ownerId: 'publisher-2' } as Comic)).toBe(true);
  });

  it('no permite a visitantes ni lectores administrar cómics', () => {
    const comic = { ownerId: 'user-1' } as Comic;
    session.logout();
    expect(permissions.canManageComic(comic)).toBe(false);

    iniciarSesion('reader');
    expect(permissions.canManageComic(comic)).toBe(false);
  });

  it('permite al publicador administrar cómics sin dueño o propios, pero no los de otros', () => {
    iniciarSesion('publisher', 'publisher-1');

    expect(permissions.canManageComic({} as Comic)).toBe(true);
    expect(permissions.canManageComic({ ownerId: 'publisher-1' } as Comic)).toBe(true);
    expect(permissions.canManageComic({ ownerId: 'publisher-2' } as Comic)).toBe(false);
  });
});
