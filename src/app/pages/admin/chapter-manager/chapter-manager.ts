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
import { DomSanitizer } from '@angular/platform-browser';
import { Subscription, firstValueFrom, of } from 'rxjs';
import { ApiError } from '../../../shared/api/api-error';
import { ComicDto } from '../../../shared/api/comic.dto';
import { toComic } from '../../../shared/api/comic.mapper';
import { DataState } from '../../../shared/components/data-state/data-state';
import { PdfViewer } from '../../../shared/components/pdf-viewer/pdf-viewer';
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
// El capítulo completo (imágenes o PDF) no debe pesar más de 110 MB en total.
const MAX_CHAPTER_TOTAL_BYTES = 110_000_000;
const MAX_IMAGES_PER_CHAPTER = 250;

const isImage = (file: File) => file.type === 'image/jpeg' || file.type === 'image/png';

/** Mismo archivo elegido dos veces (nombre, tamaño y fecha iguales). */
const sameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * Valida imágenes nuevas contra las que ya hay (en la selección o en el capítulo publicado).
 * Devuelve el mensaje de error o null si todo está bien.
 */
function validateImages(
  added: readonly File[],
  existing: readonly { size: number }[] | { count: number; bytes: number },
): string | null {
  const count = 'count' in existing ? existing.count : existing.length;
  const bytes = 'bytes' in existing ? existing.bytes : existing.reduce((sum, f) => sum + f.size, 0);

  if (!added.every(isImage)) {
    return 'Solo se aceptan imágenes JPEG o PNG; no se pueden mezclar con otros formatos.';
  }
  if (count + added.length > MAX_IMAGES_PER_CHAPTER) {
    return `Un capítulo admite máximo ${MAX_IMAGES_PER_CHAPTER} imágenes.`;
  }
  const oversized = added.find((f) => f.size > MAX_IMAGE_BYTES);
  if (oversized) return `"${oversized.name}" pesa más de 8 MB.`;
  if (bytes + added.reduce((sum, f) => sum + f.size, 0) > MAX_CHAPTER_TOTAL_BYTES) {
    return 'El capítulo (todas las imágenes juntas) no debe pesar más de 110 MB.';
  }
  return null;
}

@Component({
  selector: 'app-chapter-manager',
  imports: [DataState, FormsModule, PdfViewer, RouterLink],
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
  private readonly sanitizer = inject(DomSanitizer);

  private readonly comicId = this.route.snapshot.paramMap.get('id') ?? '';
  private readonly resource = loadResource(of(this.comicId), (id) =>
    this.comicRepository.getById(id),
  );

  protected readonly comic = signal<Comic | null>(null);
  protected readonly loading = this.resource.loading;
  protected readonly error = this.resource.error;

  /**
   * Solo el dueño del cómic o un admin pueden subir, descargar desde el panel, reordenar o eliminar.
   *  */
  protected readonly canManage = computed(() => {
    const comic = this.comic();
    return !!comic && this.permissions.canManageComic(comic);
  });

  protected readonly type = signal<ChapterType>('images');
  protected readonly number = signal<number | null>(null);
  protected readonly title = signal('');
  protected readonly files = signal<File[]>([]);
  protected readonly previews = signal<string[]>([]);
  protected readonly pdfPreviewUrl = signal<string | null>(null);
  /*
  El blob: URL lo creamos nosotros mismos (nunca viene del usuario ni del servidor), así que
   es seguro saltarse la sanitización por defecto de Angular para <iframe src>, igual que hace
   pdf-viewer.ts con URLs ya validadas.
   */
  protected readonly pdfPreviewSafeUrl = computed(() => {
    const url = this.pdfPreviewUrl();
    // Defensa extra: solo se confía en URLs blob: generadas por URL.createObjectURL.
    if (!url?.startsWith('blob:')) return null;
    // eslint-disable-next-line sonarjs/no-angular-bypass-sanitization -- blob: propio creado con URL.createObjectURL (ver comentario arriba).
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });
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
  protected readonly maxImages = MAX_IMAGES_PER_CHAPTER;

  // Renombrar un capítulo ya publicado
  protected readonly renamingNumber = signal<number | null>(null);
  protected readonly renameTitleValue = signal('');
  protected readonly renameNumberValue = signal<number | null>(null);

  // Administrar páginas de un capítulo de imágenes ya publicado
  protected readonly managingNumber = signal<number | null>(null);
  protected readonly pageBusyKey = signal<string | null>(null);
  /** Capítulo sobre el que se están arrastrando imágenes para agregarlas como páginas. */
  protected readonly pageDropNumber = signal<number | null>(null);
  /** Imagen (publicada o seleccionada) sobre la que se está arrastrando un archivo para reemplazarla. */
  protected readonly replaceTargetKey = signal<string | null>(null);

  // Vista previa del PDF de un capítulo ya publicado
  protected readonly pdfPreviewNumber = signal<number | null>(null);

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
      this.releasePdfPreview();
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

  //Selección de archivos (input y drag & drop)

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
    if (this.type() === 'pdf') this.setPdf(list[0]);
    else this.addImages(list);
  }

  /** Un capítulo PDF es un solo archivo: elegir otro reemplaza al anterior. */
  private setPdf(file: File | undefined): void {
    if (!file) return;

    if (file.type !== 'application/pdf') {
      this.fileError.set('Solo se acepta un archivo PDF.');
      return;
    }

    if (file.size > MAX_CHAPTER_TOTAL_BYTES) {
      this.fileError.set('El PDF no debe pesar más de 110 MB.');
      return;
    }

    this.releasePdfPreview();
    this.files.set([file]);
    this.previews.set([]);
    // Previsualización real del PDF seleccionado (antes de subir): el navegador lo renderiza
    // nativamente dentro del iframe, así el publicador confirma que es el archivo correcto.
    this.pdfPreviewUrl.set(URL.createObjectURL(file));
  }

  /**
   * Las imágenes se SUMAN a lo ya seleccionado: se pueden elegir o arrastrar en varias tandas
   * (o muchas de una vez) sin perder las anteriores. Las repetidas se ignoran.
   */
  private addImages(list: File[]): void {
    if (list.length === 0) return;
    const current = this.files();
    const fresh = list.filter((f) => !current.some((c) => sameFile(c, f)));
    const error = validateImages(fresh, current);
    if (error) {
      this.fileError.set(error);
      return;
    }

    this.files.set([...current, ...fresh]);
    this.previews.set([...this.previews(), ...fresh.map((f) => URL.createObjectURL(f))]);
  }

  private releasePreviews(): void {
    this.previews().forEach((url) => URL.revokeObjectURL(url));
  }

  private releasePdfPreview(): void {
    const url = this.pdfPreviewUrl();
    if (url) URL.revokeObjectURL(url);
    this.pdfPreviewUrl.set(null);
  }

  protected clearFiles(): void {
    this.releasePreviews();
    this.releasePdfPreview();
    this.files.set([]);
    this.previews.set([]);
    this.fileError.set(null);
  }

  /**
   * Quita una sola imagen de la selección antes de subir (sin tener que empezar de nuevo).
   * */
  protected removeSelectedImage(index: number): void {
    const files = [...this.files()];
    const previews = [...this.previews()];
    URL.revokeObjectURL(previews[index]);
    files.splice(index, 1);
    previews.splice(index, 1);
    this.files.set(files);
    this.previews.set(previews);
  }

  /**
   * Reordena la selección antes de subir (↑/↓), igual que ya se hace con los capítulos.
   * */
  protected moveSelectedImage(index: number, delta: number): void {
    const target = index + delta;
    const files = [...this.files()];
    const previews = [...this.previews()];
    if (target < 0 || target >= files.length) return;

    [files[index], files[target]] = [files[target], files[index]];
    [previews[index], previews[target]] = [previews[target], previews[index]];
    this.files.set(files);
    this.previews.set(previews);
  }

  /** Cambia una imagen de la selección por otra (al soltar un archivo encima de ella). */
  protected replaceSelectedImage(index: number, file: File | undefined): void {
    const files = [...this.files()];
    if (!file || index < 0 || index >= files.length || this.uploading()) return;

    const others = files.filter((_, i) => i !== index);
    const error = validateImages([file], others);
    if (error) {
      this.fileError.set(error);
      return;
    }

    const previews = [...this.previews()];
    URL.revokeObjectURL(previews[index]);
    files[index] = file;
    previews[index] = URL.createObjectURL(file);
    this.fileError.set(null);
    this.files.set(files);
    this.previews.set(previews);
  }

  // Soltar archivos encima de una imagen concreta: la reemplaza (y no la agrega)

  protected onReplaceDragOver(key: string, event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation(); // la zona de "agregar" que la contiene no debe encenderse
    this.replaceTargetKey.set(key);
    this.pageDropNumber.set(null);
  }

  protected onReplaceDragLeave(event: DragEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (target?.contains(event.relatedTarget as Node | null)) return;
    this.replaceTargetKey.set(null);
  }

  protected isReplaceTarget(key: string): boolean {
    return this.replaceTargetKey() === key;
  }

  protected onSelectedDrop(index: number, event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.replaceTargetKey.set(null);
    this.replaceSelectedImage(index, event.dataTransfer?.files?.[0]);
  }

  protected onPageDrop(chapter: Chapter, index: number, event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.replaceTargetKey.set(null);
    this.pageDropNumber.set(null);
    void this.replacePage(chapter, index, event.dataTransfer?.files ?? null);
  }

  protected pageDropKey(chapter: Chapter, index: number): string {
    return `pagina:${chapter.number}:${index}`;
  }

  protected selectedDropKey(index: number): string {
    return `seleccion:${index}`;
  }

  // Subida con progreso y cancelación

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

  // Descargar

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

  // Reordenar y eliminar capítulos completos (con confirmación)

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

  // Renombrar/renumerar un capítulo ya publicado

  protected startRename(chapter: Chapter): void {
    this.renamingNumber.set(chapter.number);
    this.renameTitleValue.set(chapter.title);
    this.renameNumberValue.set(chapter.number);
  }

  protected cancelRename(): void {
    this.renamingNumber.set(null);
  }

  protected isRenaming(chapter: Chapter): boolean {
    return this.renamingNumber() === chapter.number;
  }

  protected async saveRename(chapter: Chapter): Promise<void> {
    const comic = this.comic();
    const title = this.renameTitleValue().trim();
    const number = this.renameNumberValue();
    if (!comic || !number || !title || !this.canManage()) return;
    if (!this.realtime.ensureConnected('renombrar el capítulo')) return;

    const changes: { title?: string; number?: number } = {};
    if (title !== chapter.title) changes.title = title;
    if (number !== chapter.number) changes.number = number;
    if (Object.keys(changes).length === 0) {
      this.renamingNumber.set(null);
      return;
    }

    this.busyNumber.set(chapter.number);
    try {
      const updated = await firstValueFrom(
        this.chapterRepository.rename(comic.id, chapter.number, changes),
      );
      this.comic.set(updated);
      this.renamingNumber.set(null);
      this.toast.show('Capítulo actualizado correctamente.');
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo renombrar el capítulo.',
        'error',
      );
    } finally {
      this.busyNumber.set(null);
    }
  }

  // Administrar páginas de un capítulo de imágenes ya publicado

  protected toggleManage(chapter: Chapter): void {
    this.managingNumber.update((current) => (current === chapter.number ? null : chapter.number));
  }

  protected isManaging(chapter: Chapter): boolean {
    return this.managingNumber() === chapter.number;
  }

  protected togglePdfPreview(chapter: Chapter): void {
    this.pdfPreviewNumber.update((current) => (current === chapter.number ? null : chapter.number));
  }

  protected isPreviewingPdf(chapter: Chapter): boolean {
    return this.pdfPreviewNumber() === chapter.number;
  }

  private pageKey(number: number, index: number): string {
    return `${number}:${index}`;
  }

  protected isPageBusy(number: number, index: number): boolean {
    return this.pageBusyKey() === this.pageKey(number, index);
  }

  protected async movePage(chapter: Chapter, index: number, delta: number): Promise<void> {
    const comic = this.comic();
    const length = chapter.imageUrls?.length ?? 0;
    const target = index + delta;
    if (!comic || !this.canManage() || target < 0 || target >= length) return;
    if (!this.realtime.ensureConnected('reordenar las páginas')) return;

    const order = Array.from({ length }, (_, i) => i);
    [order[index], order[target]] = [order[target], order[index]];

    this.pageBusyKey.set(this.pageKey(chapter.number, index));
    try {
      const updated = await firstValueFrom(
        this.chapterRepository.reorderPages(comic.id, chapter.number, order),
      );
      this.comic.set(updated);
    } catch (error) {
      this.toast.show(error instanceof ApiError ? error.message : 'No se pudo reordenar.', 'error');
    } finally {
      this.pageBusyKey.set(null);
    }
  }

  protected async replacePage(
    chapter: Chapter,
    index: number,
    fileList: FileList | null,
  ): Promise<void> {
    const comic = this.comic();
    const file = fileList?.[0];
    if (!comic || !file || !this.canManage()) return;
    if (this.isPageBusy(chapter.number, index)) return;
    if (!isImage(file)) {
      this.toast.show('Solo se aceptan imágenes JPEG o PNG.', 'error');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      this.toast.show('La imagen no debe pesar más de 8 MB.', 'error');
      return;
    }
    if (!this.realtime.ensureConnected('reemplazar la página')) return;

    this.pageBusyKey.set(this.pageKey(chapter.number, index));
    try {
      const updated = await firstValueFrom(
        this.chapterRepository.replacePage(comic.id, chapter.number, index, file),
      );
      this.comic.set(updated);
      this.toast.show('Página reemplazada correctamente.');
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo reemplazar la página.',
        'error',
      );
    } finally {
      this.pageBusyKey.set(null);
    }
  }

  // Arrastrar imágenes sobre las páginas de un capítulo publicado para agregarlas al final

  protected onPagesDragOver(chapter: Chapter, event: DragEvent): void {
    event.preventDefault();
    this.pageDropNumber.set(chapter.number);
  }

  protected onPagesDragLeave(event: DragEvent): void {
    // dragleave también se dispara al pasar sobre un hijo; solo se apaga al salir de la zona
    const zone = event.currentTarget as HTMLElement | null;
    if (zone?.contains(event.relatedTarget as Node | null)) return;
    this.pageDropNumber.set(null);
  }

  protected onPagesDrop(chapter: Chapter, event: DragEvent): void {
    event.preventDefault();
    this.pageDropNumber.set(null);
    void this.addPagesToChapter(chapter, event.dataTransfer?.files ?? null);
  }

  protected isPageDropTarget(chapter: Chapter): boolean {
    return this.pageDropNumber() === chapter.number;
  }

  protected async addPagesToChapter(chapter: Chapter, fileList: FileList | null): Promise<void> {
    const comic = this.comic();
    const files = fileList ? Array.from(fileList) : [];
    if (!comic || files.length === 0 || !this.canManage()) return;
    if (this.isPageBusy(chapter.number, -1)) return;

    const error = validateImages(files, {
      count: chapter.imageUrls?.length ?? 0,
      bytes: chapter.size ?? 0,
    });
    if (error) {
      this.toast.show(error, 'error');
      return;
    }
    if (!this.realtime.ensureConnected('agregar páginas')) return;

    this.pageBusyKey.set(this.pageKey(chapter.number, -1));
    try {
      const updated = await firstValueFrom(
        this.chapterRepository.addPages(comic.id, chapter.number, files),
      );
      this.comic.set(updated);
      this.toast.show('Páginas agregadas correctamente.');
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudieron agregar las páginas.',
        'error',
      );
    } finally {
      this.pageBusyKey.set(null);
    }
  }

  protected async removePageFromChapter(chapter: Chapter, index: number): Promise<void> {
    const comic = this.comic();
    if (!comic || !this.canManage()) return;

    const ok = await this.confirm.ask(
      '¿Deseas eliminar esta página? Esta acción no se puede deshacer.',
    );
    if (!ok) return;
    if (!this.realtime.ensureConnected('eliminar la página')) return;

    this.pageBusyKey.set(this.pageKey(chapter.number, index));
    try {
      const updated = await firstValueFrom(
        this.chapterRepository.removePage(comic.id, chapter.number, index),
      );
      this.comic.set(updated);
      this.toast.show('Página eliminada correctamente.');
    } catch (error) {
      this.toast.show(
        error instanceof ApiError ? error.message : 'No se pudo eliminar la página.',
        'error',
      );
    } finally {
      this.pageBusyKey.set(null);
    }
  }
}
