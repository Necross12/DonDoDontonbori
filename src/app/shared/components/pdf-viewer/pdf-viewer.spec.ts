import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdfViewer } from './pdf-viewer';

describe('PdfViewer', () => {
  let component: PdfViewer;
  let fixture: ComponentFixture<PdfViewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdfViewer],
    }).compileComponents();

    fixture = TestBed.createComponent(PdfViewer);
    fixture.componentRef.setInput('url', '/chapter.pdf');
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const iframeSrc = async (url: string) => {
    fixture.componentRef.setInput('url', url);
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('iframe').getAttribute('src');
  };

  it.each(['/comics/a/1.pdf', 'https://bucket.s3.amazonaws.com/1.pdf', 'blob:http://localhost/1'])(
    'carga la URL permitida %s',
    async (url) => expect(await iframeSrc(url)).toBe(url),
  );

  it.each(['javascript:alert(1)', 'data:text/html,hola'])('bloquea el esquema de %s', async (url) =>
    expect(await iframeSrc(url)).toBe('about:blank'),
  );
});
