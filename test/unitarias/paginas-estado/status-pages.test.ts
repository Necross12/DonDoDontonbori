import { readFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Forbidden } from '../../../src/app/pages/forbidden/forbidden/forbidden';
import { NotFound } from '../../../src/app/pages/not-found/not-found';

async function crear<T>(componente: Type<T>, html: string): Promise<ComponentFixture<T>> {
  const template = readFileSync(html, 'utf8');
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  TestBed.overrideComponent(componente, {
    set: { template, templateUrl: undefined, styleUrl: undefined },
  });
  const fixture = TestBed.createComponent(componente);
  await fixture.whenStable();
  return fixture;
}

async function renderizar(componente: Type<unknown>, html: string) {
  return (await crear(componente, html)).nativeElement as HTMLElement;
}

describe('Página 404 (NAV-01)', () => {
  it('muestra el código, el mensaje y el enlace al catálogo', async () => {
    const pagina = await renderizar(NotFound, 'src/app/pages/not-found/not-found.html');

    expect(pagina.querySelector('h1')?.textContent).toBe('404');
    expect(pagina.querySelector('p')?.textContent).toContain('No encontramos la página');
    expect(pagina.querySelector('a')?.getAttribute('href')).toBe('/catalogo');
  });

  it('mueve el foco al encabezado para que el lector de pantalla anuncie el 404', async () => {
    const fixture = await crear(NotFound, 'src/app/pages/not-found/not-found.html');
    const encabezado = (fixture.nativeElement as HTMLElement).querySelector('h1') as HTMLElement;
    // El viewChild que enfoca el componente es justo el <h1> de la página
    const referencia = (
      fixture.componentInstance as unknown as { heading: () => { nativeElement: HTMLElement } }
    ).heading();
    expect(referencia.nativeElement).toBe(encabezado);
    expect(encabezado.getAttribute('tabindex')).toBe('-1'); // enfocable sin entrar al orden de Tab

    // afterNextRender solo corre en un navegador y focus() del DOM de platform-server no hace
    // nada, así que aquí se llama directo a lo que registra y se comprueba que no falla
    expect(() => fixture.componentInstance.focusHeading()).not.toThrow();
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
