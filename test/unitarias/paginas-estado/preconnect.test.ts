/*
preconnect (src/app/shared/utils/preconnect.ts, lo usa src/app/app.ts): el componente raíz agrega <link rel="preconnect"> al dominio de la
API para adelantar DNS, TCP y TLS. Optimización de la Entrega 5 (LCP en móvil).
*/
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { preconnect } from '../../../src/app/shared/utils/preconnect';

const enlaces = (doc: Document) =>
  Array.from(doc.head.querySelectorAll<HTMLLinkElement>('link[rel="preconnect"]'));

describe('preconnect al dominio de la API', () => {
  let doc: Document;

  beforeEach(() => {
    doc = TestBed.inject(DOCUMENT);
    doc.head.querySelectorAll('link[rel="preconnect"]').forEach((link) => link.remove());
  });

  it('OPT-01 agrega dos enlaces al origen de la API: uno con CORS y otro sin él', () => {
    preconnect(doc, 'https://api.ejemplo.test/ruta/que/se/ignora');

    const links = enlaces(doc);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://api.ejemplo.test',
      'https://api.ejemplo.test',
    ]);
    expect(links.map((link) => link.getAttribute('crossorigin'))).toEqual(['anonymous', null]);
  });

  it('OPT-01 no duplica los enlaces si se llama otra vez (hidratación)', () => {
    preconnect(doc, 'https://api.ejemplo.test');
    preconnect(doc, 'https://api.ejemplo.test');

    expect(enlaces(doc)).toHaveLength(2);
  });

  it.each([[''], ['no es una url']])(
    'OPT-01 (incorrecto) con la URL "%s" no agrega nada',
    (url) => {
      preconnect(doc, url);

      expect(enlaces(doc)).toHaveLength(0);
    },
  );
});
