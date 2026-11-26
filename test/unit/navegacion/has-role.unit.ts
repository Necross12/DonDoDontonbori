import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HasRole } from '../../../src/app/shared/directives/has-role/has-role';
import { Role, Session } from '../../../src/app/shared/services/session';

@Component({
  imports: [HasRole],
  template: `<button *appHasRole="['publisher', 'admin']">Publicar</button>`,
})
class Anfitrion {}

describe('Directiva appHasRole (NAV-05)', () => {
  const role = signal<Role>('visitor');

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: Session, useValue: { role } }] });
  });

  afterEach(() => {
    role.set('visitor');
  });

  async function renderizar(rol: Role) {
    role.set(rol);
    const fixture = TestBed.createComponent(Anfitrion);
    await fixture.whenStable();
    return fixture;
  }

  const botones = (fixture: { nativeElement: HTMLElement }) =>
    Array.from(fixture.nativeElement.querySelectorAll('button'), (b) => b.textContent);

  it('muestra el elemento a un rol permitido', async () => {
    const fixture = await renderizar('publisher');

    expect(botones(fixture)).toEqual(['Publicar']);
  });

  it('oculta el elemento a un rol no permitido', async () => {
    const fixture = await renderizar('reader');

    expect(botones(fixture)).toEqual([]);
  });

  it('actualiza el elemento cuando cambia el rol', async () => {
    const fixture = await renderizar('reader');

    role.set('admin');
    await fixture.whenStable();
    expect(botones(fixture)).toEqual(['Publicar']);

    role.set('visitor');
    await fixture.whenStable();
    expect(botones(fixture)).toEqual([]);
  });
});
