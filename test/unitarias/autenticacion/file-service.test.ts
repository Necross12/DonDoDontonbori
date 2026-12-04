import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileService } from '../../../src/app/shared/services/files/file-service';
import { environment } from '../../../src/environments/environment';

describe('FileService', () => {
  let service: FileService;
  let http: HttpTestingController;
  let createObjectUrl: jest.Mock<string, [Blob | MediaSource]>;
  let revokeObjectUrl: jest.Mock<void, [string]>;
  let originalCreateObjectUrl: PropertyDescriptor | undefined;
  let originalRevokeObjectUrl: PropertyDescriptor | undefined;
  let originalDocument: PropertyDescriptor | undefined;
  let originalWindow: PropertyDescriptor | undefined;
  let anchor: { href: string; download: string; click: jest.Mock; remove: jest.Mock };
  let appendChild: jest.Mock;
  let openWindow: jest.Mock;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), FileService],
    });
    service = TestBed.inject(FileService);
    http = TestBed.inject(HttpTestingController);

    originalCreateObjectUrl = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    originalRevokeObjectUrl = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    createObjectUrl = jest.fn<string, [Blob | MediaSource]>(() => 'blob:descarga');
    revokeObjectUrl = jest.fn<void, [string]>();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectUrl });
    originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
    originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
    anchor = { href: '', download: '', click: jest.fn(), remove: jest.fn() };
    appendChild = jest.fn();
    openWindow = jest.fn();
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: {
        createElement: jest.fn(() => anchor),
        body: { appendChild },
      } as unknown as Document,
    });
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: { open: openWindow },
    });
  });

  afterEach(() => {
    http.verify();
    if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument);
    else Reflect.deleteProperty(globalThis, 'document');
    if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
    else Reflect.deleteProperty(globalThis, 'window');
    if (originalCreateObjectUrl)
      Object.defineProperty(URL, 'createObjectURL', originalCreateObjectUrl);
    else Reflect.deleteProperty(URL, 'createObjectURL');
    if (originalRevokeObjectUrl)
      Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectUrl);
    else Reflect.deleteProperty(URL, 'revokeObjectURL');
  });

  it('resuelve URLs absolutas, blob, data y rutas relativas de la API', () => {
    expect(service.resolveUrl('https://cdn.example.test/chapter.pdf')).toBe(
      'https://cdn.example.test/chapter.pdf',
    );

    expect(service.resolveUrl('blob:chapter')).toBe('blob:chapter');
    expect(service.resolveUrl('data:application/pdf;base64,abc')).toBe(
      'data:application/pdf;base64,abc',
    );

    expect(service.resolveUrl('/uploads/chapter.pdf')).toBe(
      `${environment.authUrl}/uploads/chapter.pdf`,
    );

    expect(service.resolveUrl('uploads/chapter.pdf')).toBe(
      `${environment.authUrl}/uploads/chapter.pdf`,
    );
  });

  it('fetchBlob solicita una respuesta binaria a la URL resuelta', () => {
    let recibido: Blob | undefined;

    service.fetchBlob('/uploads/chapter.pdf').subscribe((blob) => (recibido = blob));
    const request = http.expectOne(`${environment.authUrl}/uploads/chapter.pdf`);
    const blob = new Blob(['capítulo'], { type: 'application/pdf' });
    request.flush(blob);

    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('blob');
    expect(recibido).toBe(blob);
  });

  it('download guarda el blob con el nombre dado y libera la URL temporal', () => {
    let terminado = false;

    service.download({ url: '/uploads/chapter.pdf', fileName: 'capitulo-1.pdf' }).subscribe(() => {
      terminado = true;
    });

    http
      .expectOne(`${environment.authUrl}/uploads/chapter.pdf`)
      .flush(new Blob(['pdf'], { type: 'application/pdf' }));

    expect(terminado).toBe(true);
    expect(createObjectUrl).toHaveBeenCalledTimes(1);
    expect(anchor.click).toHaveBeenCalledTimes(1);
    expect(anchor.download).toBe('capitulo-1.pdf');
    expect(appendChild).toHaveBeenCalledWith(anchor);
    expect(anchor.remove).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:descarga');
  });

  it('downloadAll descarga los archivos secuencialmente', () => {
    let resultado: void | undefined;

    service
      .downloadAll([
        { url: '/uploads/1.pdf', fileName: '1.pdf' },
        { url: '/uploads/2.pdf', fileName: '2.pdf' },
      ])
      .subscribe((value) => (resultado = value));
    http.expectOne(`${environment.authUrl}/uploads/1.pdf`).flush(new Blob(['1']));
    http.expectOne(`${environment.authUrl}/uploads/2.pdf`).flush(new Blob(['2']));

    expect(resultado).toBeUndefined();
    expect(createObjectUrl).toHaveBeenCalledTimes(2);
  });

  it('open abre el archivo en una pestaña protegida contra acceso a window.opener', () => {
    service.open('/uploads/chapter.pdf');

    expect(openWindow).toHaveBeenCalledWith(
      `${environment.authUrl}/uploads/chapter.pdf`,
      '_blank',
      'noopener',
    );
  });
});
