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
}
