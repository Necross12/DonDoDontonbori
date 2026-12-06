import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { NEVER, of } from 'rxjs';
import { Chapter } from '../../../src/app/shared/models/chapter';
import { ChapterManager } from '../../../src/app/pages/admin/chapter-manager/chapter-manager';
import { ChapterRepository } from '../../../src/app/shared/repositories/chapter-repository';
import { ComicRepository } from '../../../src/app/shared/repositories/comic-repository';
import { Confirm } from '../../../src/app/shared/services/confirm/confirm';
import { FileService } from '../../../src/app/shared/services/files/file-service';
import { Permissions } from '../../../src/app/shared/services/permissions';
import { Realtime } from '../../../src/app/shared/services/realtime/realtime';
import { Toast } from '../../../src/app/shared/services/toast/toast';

interface ChapterFileHarness {
  type: { set(value: 'pdf'): void };
  fileError(): string | null;
  files(): File[];
  previews(): string[];
  onFilesSelected(files: FileList | null): void;
  comic: { set(value: unknown): void };
  addPagesToChapter(chapter: Chapter, files: FileList | null): Promise<void>;
  replaceSelectedImage(index: number, file: File | undefined): void;
  replacePage(chapter: Chapter, index: number, files: FileList | null): Promise<void>;
}

interface Dobles {
  addPages: jest.Mock;
  toast: jest.Mock;
  replacePage?: jest.Mock;
}

function crear(dobles: Dobles = { addPages: jest.fn(), toast: jest.fn() }): ChapterFileHarness {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: convertToParamMap({ id: 'comic-1' }) } },
      },
      { provide: ComicRepository, useValue: { getById: jest.fn(() => NEVER) } },
      {
        provide: ChapterRepository,
        useValue: { addPages: dobles.addPages, replacePage: dobles.replacePage ?? jest.fn() },
      },
      { provide: FileService, useValue: {} },
      { provide: Permissions, useValue: { canManageComic: () => true } },
      {
        provide: Realtime,
        useValue: {
          on: jest.fn(() => of(null)),
          reconnected$: NEVER,
          ensureConnected: () => true,
        },
      },
      { provide: Confirm, useValue: {} },
      { provide: Toast, useValue: { show: dobles.toast } },
    ],
  });
  return TestBed.runInInjectionContext(() => new ChapterManager()) as unknown as ChapterFileHarness;
}

function fileList(...files: File[]): FileList {
  return files as unknown as FileList;
}

function fileSize(bytes: number): File {
  const file = new File(['pdf'], 'capitulo.pdf', { type: 'application/pdf' });
  Object.defineProperty(file, 'size', { configurable: true, value: bytes });
  return file;
}

function imagen(nombre: string, bytes = 1_000): File {
  const file = new File(['img'], nombre, { type: 'image/png', lastModified: 1 });
  Object.defineProperty(file, 'size', { configurable: true, value: bytes });
  return file;
}

describe('Validación de archivos PDF de capítulos', () => {
  it('acepta un archivo PDF válido dentro del límite de 110 MB', () => {
    const manager = crear();
    const file = fileSize(110_000_000);
    manager.type.set('pdf');

    manager.onFilesSelected(fileList(file));

    expect(manager.fileError()).toBeNull();
    expect(manager.files()).toEqual([file]);
  });

  it('rechaza un archivo que no tenga MIME application/pdf', () => {
    const manager = crear();
    manager.type.set('pdf');

    manager.onFilesSelected(fileList(new File(['texto'], 'capitulo.txt', { type: 'text/plain' })));

    expect(manager.fileError()).toBe('Solo se acepta un archivo PDF.');
    expect(manager.files()).toEqual([]);
  });

  it('rechaza un PDF que excede 110 MB', () => {
    const manager = crear();
    manager.type.set('pdf');

    manager.onFilesSelected(fileList(fileSize(110_000_001)));

    expect(manager.fileError()).toBe('El PDF no debe pesar más de 110 MB.');
    expect(manager.files()).toEqual([]);
  });
});

describe('Selección de imágenes de un capítulo nuevo', () => {
  it('acepta muchas imágenes de una sola vez', () => {
    const manager = crear();
    const imagenes = Array.from({ length: 40 }, (_, i) => imagen(`p${i + 1}.png`));

    manager.onFilesSelected(fileList(...imagenes));

    expect(manager.fileError()).toBeNull();
    expect(manager.files()).toHaveLength(40);
    expect(manager.previews()).toHaveLength(40);
  });

  it('suma las imágenes elegidas en otra tanda sin perder las anteriores', () => {
    const manager = crear();

    manager.onFilesSelected(fileList(imagen('p1.png'), imagen('p2.png')));
    manager.onFilesSelected(fileList(imagen('p3.png')));

    expect(manager.files().map((f) => f.name)).toEqual(['p1.png', 'p2.png', 'p3.png']);
  });

  it('ignora una imagen que ya estaba seleccionada', () => {
    const manager = crear();

    manager.onFilesSelected(fileList(imagen('p1.png')));
    manager.onFilesSelected(fileList(imagen('p1.png'), imagen('p2.png')));

    expect(manager.files().map((f) => f.name)).toEqual(['p1.png', 'p2.png']);
  });

  it('rechaza la tanda que pasa de 250 imágenes y conserva lo ya elegido', () => {
    const manager = crear();
    manager.onFilesSelected(
      fileList(...Array.from({ length: 250 }, (_, i) => imagen(`p${i + 1}.png`))),
    );

    manager.onFilesSelected(fileList(imagen('p251.png')));

    expect(manager.fileError()).toBe('Un capítulo admite máximo 250 imágenes.');
    expect(manager.files()).toHaveLength(250);
  });

  it('rechaza la tanda si con ella el capítulo pasa de 110 MB', () => {
    const manager = crear();
    manager.onFilesSelected(
      fileList(...Array.from({ length: 13 }, (_, i) => imagen(`p${i + 1}.png`, 7_900_000))),
    );

    manager.onFilesSelected(fileList(imagen('extra.png', 7_900_000)));

    expect(manager.fileError()).toBe(
      'El capítulo (todas las imágenes juntas) no debe pesar más de 110 MB.',
    );
    expect(manager.files()).toHaveLength(13);
  });
});

describe('Agregar páginas arrastrando a un capítulo publicado', () => {
  const capitulo = (paginas: number, bytes = 0) =>
    new Chapter(
      2,
      'Pruebas',
      undefined,
      'images',
      Array.from({ length: paginas }, (_, i) => `/p${i}.png`),
      undefined,
      bytes,
    );

  function conComic(dobles: Dobles): ChapterFileHarness {
    const manager = crear(dobles);
    manager.comic.set({ id: 'comic-1', chapters: [] });
    return manager;
  }

  it('sube las imágenes soltadas al final del capítulo', async () => {
    const dobles = {
      addPages: jest.fn(() => of({ id: 'comic-1', chapters: [] })),
      toast: jest.fn(),
    };
    const manager = conComic(dobles);
    const nuevas = [imagen('falto.png')];

    await manager.addPagesToChapter(capitulo(1), fileList(...nuevas));

    expect(dobles.addPages).toHaveBeenCalledWith('comic-1', 2, nuevas);
    expect(dobles.toast).toHaveBeenCalledWith('Páginas agregadas correctamente.');
  });

  it('no sube un archivo que no es imagen', async () => {
    const dobles = { addPages: jest.fn(), toast: jest.fn() };
    const manager = conComic(dobles);

    await manager.addPagesToChapter(capitulo(1), fileList(fileSize(1_000)));

    expect(dobles.addPages).not.toHaveBeenCalled();
    expect(dobles.toast).toHaveBeenCalledWith(
      'Solo se aceptan imágenes JPEG o PNG; no se pueden mezclar con otros formatos.',
      'error',
    );
  });

  it('no sube si el capítulo ya tiene 250 páginas', async () => {
    const dobles = { addPages: jest.fn(), toast: jest.fn() };
    const manager = conComic(dobles);

    await manager.addPagesToChapter(capitulo(250), fileList(imagen('extra.png')));

    expect(dobles.addPages).not.toHaveBeenCalled();
    expect(dobles.toast).toHaveBeenCalledWith('Un capítulo admite máximo 250 imágenes.', 'error');
  });
});

describe('Soltar una imagen encima de otra la reemplaza', () => {
  it('en la selección: cambia esa imagen y deja las demás en su lugar', () => {
    const manager = crear();
    manager.onFilesSelected(fileList(imagen('p1.png'), imagen('p2.png'), imagen('p3.png')));

    manager.replaceSelectedImage(1, imagen('nueva.png'));

    expect(manager.files().map((f) => f.name)).toEqual(['p1.png', 'nueva.png', 'p3.png']);
    expect(manager.previews()).toHaveLength(3);
  });

  it('en la selección: no cambia la imagen por un archivo que no es imagen', () => {
    const manager = crear();
    manager.onFilesSelected(fileList(imagen('p1.png')));

    manager.replaceSelectedImage(0, fileSize(1_000));

    expect(manager.fileError()).toBe(
      'Solo se aceptan imágenes JPEG o PNG; no se pueden mezclar con otros formatos.',
    );
    expect(manager.files().map((f) => f.name)).toEqual(['p1.png']);
  });

  const publicado = new Chapter(2, 'Pruebas', undefined, 'images', ['/p0.png', '/p1.png']);

  it('en un capítulo publicado: reemplaza la página donde se soltó', async () => {
    const dobles = {
      addPages: jest.fn(),
      toast: jest.fn(),
      replacePage: jest.fn(() => of({ id: 'comic-1', chapters: [] })),
    };
    const manager = crear(dobles);
    manager.comic.set({ id: 'comic-1', chapters: [] });
    const nueva = imagen('nueva.png');

    await manager.replacePage(publicado, 1, fileList(nueva));

    expect(dobles.replacePage).toHaveBeenCalledWith('comic-1', 2, 1, nueva);
    expect(dobles.addPages).not.toHaveBeenCalled();
  });

  it('en un capítulo publicado: no reemplaza con un archivo que no es imagen', async () => {
    const dobles = { addPages: jest.fn(), toast: jest.fn(), replacePage: jest.fn() };
    const manager = crear(dobles);
    manager.comic.set({ id: 'comic-1', chapters: [] });

    await manager.replacePage(publicado, 0, fileList(fileSize(1_000)));

    expect(dobles.replacePage).not.toHaveBeenCalled();
    expect(dobles.toast).toHaveBeenCalledWith('Solo se aceptan imágenes JPEG o PNG.', 'error');
  });
});
