import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription, firstValueFrom, of } from 'rxjs';
import { ApiError } from '../../../shared/api/api-error';
import { ComicDto } from '../../../shared/api/comic.dto';
import { toComic } from '../../../shared/api/comic.mapper';
import { DataState } from '../../../shared/components/data-state/data-state';
import { Chapter } from '../../../shared/models/chapter';
import type { ChapterType } from '../../../shared/models/chapter-type';
import { Comic } from '../../../shared/models/comic';
import { ChapterRepository } from '../../../shared/repositories/chapter-repository';
import { ComicRepository } from '../../../shared/repositories/comic-repository';
import { Confirm } from '../../../shared/services/confirm/confirm';
import { FileService } from '../../../shared/services/files/file-service';
import { Permissions } from '../../../shared/services/permissions';
import { Realtime } from '../../../shared/services/realtime/realtime';
import { Toast } from '../../../shared/services/toast/toast';
import { fileNameFromUrl } from '../../../shared/utils/file-name';
import { formatBytes } from '../../../shared/utils/format-bytes';
import { loadResource } from '../../../shared/utils/load-resource';

// Mismos límites que backend/src/config/multer.ts
const MAX_IMAGE_BYTES = 8_000_000; // 8 MB por página
const MAX_PDF_BYTES = 50_000_000; // 50 MB por PDF
const MAX_IMAGES_PER_CHAPTER = 80;

@Component({
  selector: 'app-chapter-manager',
  imports: [DataState, FormsModule, RouterLink],
  templateUrl: './chapter-manager.html',
  styleUrl: './chapter-manager.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChapterManager {
  private readonly route = inject(ActivatedRoute);
  private readonly comicRepository = inject(ComicRepository);
  private readonly chapterRepository = inject(ChapterRepository);
  private readonly fileService = inject(FileService);
  private readonly permissions = inject(Permissions);
  private readonly realtime = inject(Realtime);
  private readonly confirm = inject(Confirm);
  private readonly toast = inject(Toast);
  private readonly destroyRef = inject(DestroyRef);

  private readonly comicId = this.route.snapshot.paramMap.get('id') ?? '';
  private readonly resource = loadResource(of(this.comicId), (id) =>
    this.comicRepository.getById(id),
  );

  protected readonly comic = signal<Comic | null>(null);
  protected readonly loading = this.resource.loading;
  protected readonly error = this.resource.error;

  /** Solo el dueño del cómic o un admin pueden subir, descargar desde el panel, reordenar o eliminar. */
  protected readonly canManage = computed(() => {
    const comic = this.comic();
    return !!comic && this.permissions.canManageComic(comic);
  });

  protected readonly type = signal<ChapterType>('images');
  protected readonly number = signal<number | null>(null);
  protected readonly title = signal('');
  protected readonly files = signal<File[]>([]);
  protected readonly previews = signal<string[]>([]);
  protected readonly fileError = signal<string | null>(null);
  protected readonly dragging = signal(false);
  protected readonly uploading = signal(false);
  protected readonly progress = signal(0);
  protected readonly busyNumber = signal<number | null>(null);
  protected readonly downloadingNumber = signal<number | null>(null);

  /** Peso total de lo seleccionado, para que el usuario sepa cuánto va a subir. */
  protected readonly totalBytes = computed(() =>
    this.files().reduce((sum, file) => sum + file.size, 0),
  );

  protected readonly formatBytes = formatBytes;

  private upload$?: Subscription;

  constructor() {
    effect(() => {
      const data = this.resource.data();
      if (data) this.comic.set(data);
    });

    // Tiempo real: otro usuario cambió este cómic (capítulos nuevos, reorden, etc.)
    this.realtime
      .on<{ comic?: ComicDto }>('comic:updated')
      .pipe(takeUntilDestroyed())
      .subscribe((payload) => {
        if (payload?.comic?.id === this.comicId) this.comic.set(toComic(payload.comic));
      });

    // Al reconectar se resincroniza en silencio (sin parpadeo de "cargando")
    this.realtime.reconnected$.pipe(takeUntilDestroyed()).subscribe(() => void this.refresh());

    this.destroyRef.onDestroy(() => {
      this.releasePreviews();
      this.upload$?.unsubscribe();
    });
  }

  private async refresh(): Promise<void> {
    try {
      this.comic.set(await firstValueFrom(this.comicRepository.getById(this.comicId)));
    } catch {
      // se conserva lo que ya se tenía
    }
  }

  // ---- Selección de archivos (input y drag & drop) ----

  protected onFilesSelected(fileList: FileList | null): void {
    this.setFiles(fileList ? Array.from(fileList) : []);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  protected onDragLeave(): void {
    this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.setFiles(event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : []);
  }

  private setFiles(list: File[]): void {
    this.fileError.set(null);
    this.releasePreviews();

    if (this.type() === 'pdf') {
      const file = list[0];
      if (!file) return;

      if (file.type !== 'application/pdf') {
        this.fileError.set('Solo se acepta un archivo PDF.');
        return;
      }

      if (file.size > MAX_PDF_BYTES) {
        this.fileError.set('El PDF no debe pesar más de 50 MB.');
        return;
      }

      this.files.set([file]);
      this.previews.set([]);
      return;
    }

    const images = list.filter((f) => f.type === 'image/jpeg' || f.type === 'image/png');
    if (images.length !== list.length) {
      this.fileError.set(
        'Solo se aceptan imágenes JPEG o PNG; no se pueden mezclar con otros formatos.',
      );
      return;
    }

    if (images.length > MAX_IMAGES_PER_CHAPTER) {
      this.fileError.set(`Un capítulo admite máximo ${MAX_IMAGES_PER_CHAPTER} imágenes.`);
      return;
    }

    const oversized = images.find((f) => f.size > MAX_IMAGE_BYTES);

    if (oversized) {
      this.fileError.set(`"${oversized.name}" pesa más de 8 MB.`);
      return;
    }

    this.files.set(images);
    this.previews.set(images.map((f) => URL.createObjectURL(f)));
  }

  private releasePreviews(): void {
    this.previews().forEach((url) => URL.revokeObjectURL(url));
  }

  protected clearFiles(): void {
    this.releasePreviews();
    this.files.set([]);
    this.previews.set([]);
    this.fileError.set(null);
  }

  // ---- Subida con progreso y cancelación ----

  protected async submit(): Promise<void> {
    const comic = this.comic();
    const number = this.number();
    const title = this.title().trim();
    const files = this.files();
    if (!comic || !number || !title || files.length === 0 || this.uploading()) return;
    if (!this.canManage()) return;
    if (!this.realtime.ensureConnected('subir el capítulo')) return;

    this.uploading.set(true);
    this.progress.set(0);

    const upload$ =
      this.type() === 'images'
        ? this.chapterRepository.uploadImages(comic.id, number, title, files)
        : this.chapterRepository.uploadPdf(comic.id, number, title, files[0]);

    this.upload$ = upload$.subscribe({
      next: (event) => {
        this.progress.set(event.progress);
        if (event.comic) {
          this.comic.set(event.comic);
          this.toast.show('Capítulo agregado correctamente.');
          this.resetForm();
        }
      },

      error: (error: unknown) => {
        this.uploading.set(false);
        this.toast.show(
          error instanceof ApiError ? error.message : 'No se pudo subir el capítulo.',
          'error',
        );
      },

      complete: () => this.uploading.set(false),
    });
  }

  protected cancelUpload(): void {
    this.upload$?.unsubscribe();
    this.uploading.set(false);
    this.progress.set(0);
    this.toast.show('Subida cancelada.', 'info');
  }

  private resetForm(): void {
    this.clearFiles();
    this.number.set(null);
    this.title.set('');
  }

  // ---- Descargar ----

  protected async download(chapter: Chapter): Promise<void> {
    const comic = this.comic();
    if (!comic || this.downloadingNumber() !== null) return;

    const files =
      chapter.type === 'pdf' && chapter.pdfUrl
        ? [{ url: chapter.pdfUrl, fileName: chapter.displayName }]
        : (chapter.imageUrls ?? []).map((url, index) => ({
            url,
            fileName: `${comic.id}-cap-${chapter.number}-${index + 1}-${fileNameFromUrl(url, 'pagina.jpg')}`,
          }));

    if (files.length === 0) {
      this.toast.show('Este capítulo no tiene archivos para descargar.', 'error');
      return;
    }

    this.downloadingNumber.set(chapter.number);
    try {
      await firstValueFrom(this.fileService.downloadAll(files));
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo descargar el archivo.',
        'error',
      );
    } finally {
      this.downloadingNumber.set(null);
    }
  }

  // ---- Reordenar y eliminar (con confirmación) ----

  protected moveUp(chapter: Chapter): Promise<void> {
    return this.move(chapter, -1);
  }

  protected moveDown(chapter: Chapter): Promise<void> {
    return this.move(chapter, 1);
  }

  private async move(chapter: Chapter, delta: number): Promise<void> {
    const comic = this.comic();
    if (!comic || !this.canManage()) return;

    const order = comic.chapters.map((c) => c.number);
    const index = order.indexOf(chapter.number);
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    if (!this.realtime.ensureConnected('reordenar los capítulos')) return;

    [order[index], order[target]] = [order[target], order[index]];

    this.busyNumber.set(chapter.number);
    try {
      const updated = await firstValueFrom(this.chapterRepository.reorder(comic.id, order));
      this.comic.set(updated);
    } catch (error) {
      this.toast.show(error instanceof ApiError ? error.message : 'No se pudo reordenar.', 'error');
    } finally {
      this.busyNumber.set(null);
    }
  }

  protected async remove(chapter: Chapter): Promise<void> {
    const comic = this.comic();
    if (!comic || !this.canManage()) return;
    if (!this.realtime.ensureConnected('eliminar el capítulo')) return;

    const ok = await this.confirm.ask(
      `¿Deseas eliminar "${chapter.title}"? Esta acción no se puede deshacer.`,
    );
    if (!ok) return;

    this.busyNumber.set(chapter.number);
    try {
      const updated = await firstValueFrom(this.chapterRepository.remove(comic.id, chapter.number));
      this.comic.set(updated);
      this.toast.show('Capítulo eliminado correctamente.');
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo eliminar el capítulo.',
        'error',
      );
    } finally {
      this.busyNumber.set(null);
    }
  }
}
