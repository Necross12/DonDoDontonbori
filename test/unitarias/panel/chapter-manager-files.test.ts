import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { NEVER, of } from 'rxjs';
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
  onFilesSelected(files: FileList | null): void;
}

describe('Validación de archivos PDF de capítulos', () => {
  function crear(): ChapterFileHarness {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'comic-1' }) } },
        },
        { provide: ComicRepository, useValue: { getById: jest.fn(() => NEVER) } },
        { provide: ChapterRepository, useValue: {} },
        { provide: FileService, useValue: {} },
        { provide: Permissions, useValue: {} },
        {
          provide: Realtime,
          useValue: { on: jest.fn(() => of(null)), reconnected$: NEVER },
        },
        { provide: Confirm, useValue: {} },
        { provide: Toast, useValue: {} },
      ],
    });
    return TestBed.runInInjectionContext(
      () => new ChapterManager(),
    ) as unknown as ChapterFileHarness;
  }

  function fileList(file: File): FileList {
    return [file] as unknown as FileList;
  }

  function fileSize(bytes: number): File {
    const file = new File(['pdf'], 'capitulo.pdf', { type: 'application/pdf' });
    Object.defineProperty(file, 'size', { configurable: true, value: bytes });
    return file;
  }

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
