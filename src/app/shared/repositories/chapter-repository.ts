import { Observable } from 'rxjs';
import { Comic } from '../models/comic';

export interface ChapterUploadEvent {
  readonly progress: number; // 0-100
  readonly comic?: Comic; // presente solo en el evento final
}

export abstract class ChapterRepository {
  abstract uploadImages(
    comicId: string,
    number: number,
    title: string,
    files: File[],
  ): Observable<ChapterUploadEvent>;
  abstract uploadPdf(
    comicId: string,
    number: number,
    title: string,
    file: File,
  ): Observable<ChapterUploadEvent>;
  abstract reorder(comicId: string, order: number[]): Observable<Comic>;
  abstract remove(comicId: string, number: number): Observable<Comic>;

  /**
   * Cambia el título y/o el número de un capítulo ya existente.
   * */
  abstract rename(
    comicId: string,
    number: number,
    changes: { title?: string; number?: number },
  ): Observable<Comic>;

  /**
   * Agrega páginas (imágenes) al final de un capítulo de imágenes que ya existe.
   * */
  abstract addPages(comicId: string, number: number, files: File[]): Observable<Comic>;

  /**
   * Reemplaza una sola página de un capítulo de imágenes, por su índice.
   * */
  abstract replacePage(
    comicId: string,
    number: number,
    index: number,
    file: File,
  ): Observable<Comic>;

  // Quita una sola página de un capítulo de imágenes, por su índice.
  abstract removePage(comicId: string, number: number, index: number): Observable<Comic>;

  // Reordena las páginas de un capítulo de imágenes (índices actuales en el nuevo orden).
  abstract reorderPages(comicId: string, number: number, order: number[]): Observable<Comic>;
}
