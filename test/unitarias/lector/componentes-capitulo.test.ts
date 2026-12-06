/*
Componentes de capítulo que usan el detalle y el lector, con su plantilla real:
- ChapterItem (src/app/shared/components/chapter-item/): la fila de cada capítulo en el detalle.
- PdfViewer (src/app/shared/components/pdf-viewer/): el visor de capítulos en PDF del lector.

Datos: datos/capitulos.csv y datos/urls-visor.csv (EP: esquemas permitidos y no permitidos).
*/
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChapterItem } from '../../../src/app/shared/components/chapter-item/chapter-item';
import { PdfViewer } from '../../../src/app/shared/components/pdf-viewer/pdf-viewer';
import { Chapter } from '../../../src/app/shared/models/chapter';
import type { ChapterType } from '../../../src/app/shared/models/chapter-type';
import { ReadStatus } from '../../../src/app/shared/services/read-status';
import { lista } from '../../compartido/leer-csv';
import { datosCsv, opcional, texto, usarPlantillasReales } from './apoyo';

const capitulos = datosCsv('capitulos.csv').filter((fila) => fila['title']);
const urls = datosCsv('urls-visor.csv');

describe('ChapterItem', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    usarPlantillasReales();
  });

  it.each(capitulos)('DET-01 $descripcion: enlace al lector, etiqueta y título', async (fila) => {
    const fixture = TestBed.createComponent(ChapterItem);
    const capitulo = new Chapter(
      Number(fila['number']),
      fila['title'] ?? '',
      opcional(fila['pdfUrl']),
      fila['type'] as ChapterType,
      fila['imageUrls'] ? lista(fila['imageUrls']) : undefined,
    );
    fixture.componentRef.setInput('comicId', 'initial-d');
    fixture.componentRef.setInput('chapter', capitulo);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('a')?.getAttribute('href')).toBe(
      `/comics/initial-d/leer/${fila['number']}`,
    );
    expect(texto(elemento.querySelector('.label'))).toBe(fila['label']);
    expect(texto(elemento.querySelector('.title'))).toBe(fila['title']);
    // El ojo va fuera del enlace: es un control aparte para marcar leído/no leído
    expect(elemento.querySelector('a .badge-read')).toBeFalsy();
    expect(elemento.querySelector('.cta .badge-read')).toBeTruthy();
  });

  describe('estado de lectura', () => {
    beforeEach(() => globalThis.localStorage?.removeItem('dondo.leidos'));

    const pintar = async () => {
      const fixture = TestBed.createComponent(ChapterItem);
      fixture.componentRef.setInput('comicId', 'initial-d');
      fixture.componentRef.setInput('chapter', new Chapter(1, 'Capítulo 1', undefined, 'images'));
      await fixture.whenStable();
      return (fixture.nativeElement as HTMLElement).querySelector('.badge-read');
    };

    it('muestra "no leído" si el capítulo no se ha abierto', async () => {
      expect((await pintar())?.getAttribute('class')).not.toContain('is-read');
    });

    it('muestra "leído" si el capítulo ya se abrió en este navegador', async () => {
      TestBed.inject(ReadStatus).markRead('initial-d', 1);

      expect((await pintar())?.getAttribute('class')).toContain('is-read');
    });

    it('el ojo alterna el estado sin abrir el capítulo', async () => {
      const ojo = (await pintar()) as HTMLElement;
      const estado = TestBed.inject(ReadStatus);

      expect(ojo.getAttribute('aria-label')).toBe('Marcar como leído');
      ojo.click();
      expect(estado.isRead('initial-d', 1)).toBe(true);
      ojo.click();
      expect(estado.isRead('initial-d', 1)).toBe(false);
    });
  });
});

describe('PdfViewer (LEC-06)', () => {
  let fixture: ComponentFixture<PdfViewer>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    usarPlantillasReales();
    fixture = TestBed.createComponent(PdfViewer);
  });

  const iframe = () => (fixture.nativeElement as HTMLElement).querySelector('iframe');

  it.each(urls)('$caso $descripcion → permitida: $permitida', async (fila) => {
    fixture.componentRef.setInput('url', fila['url']);
    await fixture.whenStable();

    expect(iframe()?.getAttribute('src')).toBe(
      fila['permitida'] === 'si' ? fila['url'] : 'about:blank',
    );
  });

  it('LEC-06 usa "Visor de PDF" como título si no se le da otro', async () => {
    fixture.componentRef.setInput('url', '/capitulo.pdf');
    await fixture.whenStable();

    expect(iframe()?.getAttribute('title')).toBe('Visor de PDF');
  });

  it('LEC-06 cambia de archivo al pasar a otro capítulo', async () => {
    fixture.componentRef.setInput('url', '/comics/initial-d/chapters/Initial_D_1.pdf');
    await fixture.whenStable();
    fixture.componentRef.setInput('url', '/comics/initial-d/chapters/Initial_D_2.pdf');
    fixture.componentRef.setInput('title', 'Initial D - Capítulo 02');
    await fixture.whenStable();

    expect(iframe()?.getAttribute('src')).toBe('/comics/initial-d/chapters/Initial_D_2.pdf');
    expect(iframe()?.getAttribute('title')).toBe('Initial D - Capítulo 02');
  });
});
