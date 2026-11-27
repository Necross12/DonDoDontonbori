import { readFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Forbidden } from '../../../src/app/pages/forbidden/forbidden/forbidden';
import { NotFound } from '../../../src/app/pages/not-found/not-found';

async function renderizar(componente: Type<unknown>, html: string) {
  const template = readFileSync(html, 'utf8');
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  TestBed.overrideComponent(componente, {
    set: { template, templateUrl: undefined, styleUrl: undefined },
  });
  const fixture = TestBed.createComponent(componente);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Página 404 (NAV-01)', () => {
  it('muestra el código, el mensaje y el enlace al catálogo', async () => {
    const pagina = await renderizar(NotFound, 'src/app/pages/not-found/not-found.html');

    expect(pagina.querySelector('h1')?.textContent).toBe('404');
    expect(pagina.querySelector('p')?.textContent).toContain('No encontramos la página');
    expect(pagina.querySelector('a')?.getAttribute('href')).toBe('/catalogo');
  });
});

describe('Página de acceso denegado (NAV-02)', () => {
  it('muestra el código, el mensaje y el enlace al catálogo', async () => {
    const pagina = await renderizar(Forbidden, 'src/app/pages/forbidden/forbidden/forbidden.html');

    expect(pagina.querySelector('h1')?.textContent).toBe('403');
    expect(pagina.querySelector('p')?.textContent).toContain('Acceso denegado');
    expect(pagina.querySelector('a')?.getAttribute('href')).toBe('/catalogo');
  });
});
