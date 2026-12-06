import { HttpClient, HttpEventType } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, filter, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ComicDto } from '../api/comic.dto';
import { toComic } from '../api/comic.mapper';
import { Comic } from '../models/comic';
import { ChapterRepository, ChapterUploadEvent } from './chapter-repository';

@Injectable({ providedIn: 'root' })
export class HttpChapterRepository extends ChapterRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.authUrl}/comics`;

  uploadImages(
    comicId: string,
    number: number,
    title: string,
    files: File[],
  ): Observable<ChapterUploadEvent> {
    const form = new FormData();
    form.append('number', String(number));
    form.append('title', title);
    files.forEach((file) => form.append('images', file));
    return this.upload(`${this.chapterUrl(comicId)}/imagenes`, form);
  }

  uploadPdf(
    comicId: string,
    number: number,
    title: string,
    file: File,
  ): Observable<ChapterUploadEvent> {
    const form = new FormData();
    form.append('number', String(number));
    form.append('title', title);
    form.append('pdf', file);
    return this.upload(`${this.chapterUrl(comicId)}/pdf`, form);
  }

  reorder(comicId: string, order: number[]): Observable<Comic> {
    return this.http
      .patch<ComicDto>(`${this.chapterUrl(comicId)}/orden`, { order })
      .pipe(map(toComic));
  }

  remove(comicId: string, number: number): Observable<Comic> {
    return this.http.delete<ComicDto>(`${this.chapterUrl(comicId)}/${number}`).pipe(map(toComic));
  }

  rename(
    comicId: string,
    number: number,
    changes: { title?: string; number?: number },
  ): Observable<Comic> {
    return this.http
      .patch<ComicDto>(`${this.chapterUrl(comicId)}/${number}`, changes)
      .pipe(map(toComic));
  }

  addPages(comicId: string, number: number, files: File[]): Observable<Comic> {
    const form = new FormData();
    files.forEach((file) => form.append('images', file));
    return this.http
      .post<ComicDto>(`${this.chapterUrl(comicId)}/${number}/paginas`, form)
      .pipe(map(toComic));
  }

  replacePage(comicId: string, number: number, index: number, file: File): Observable<Comic> {
    const form = new FormData();
    form.append('image', file);
    return this.http
      .put<ComicDto>(`${this.chapterUrl(comicId)}/${number}/paginas/${index}`, form)
      .pipe(map(toComic));
  }

  removePage(comicId: string, number: number, index: number): Observable<Comic> {
    return this.http
      .delete<ComicDto>(`${this.chapterUrl(comicId)}/${number}/paginas/${index}`)
      .pipe(map(toComic));
  }

  reorderPages(comicId: string, number: number, order: number[]): Observable<Comic> {
    return this.http
      .patch<ComicDto>(`${this.chapterUrl(comicId)}/${number}/paginas/orden`, { order })
      .pipe(map(toComic));
  }

  private chapterUrl(comicId: string): string {
    return `${this.url}/${encodeURIComponent(comicId)}/capitulos`;
  }

  // Progreso real de subida (HttpClient con reportProgress) para la barra y el botón de cancelar.
  private upload(url: string, form: FormData): Observable<ChapterUploadEvent> {
    return this.http.post<ComicDto>(url, form, { reportProgress: true, observe: 'events' }).pipe(
      filter(
        (event) =>
          event.type === HttpEventType.UploadProgress || event.type === HttpEventType.Response,
      ),
      map((event) => {
        if (event.type === HttpEventType.Response) {
          return { progress: 100, comic: toComic(event.body as ComicDto) };
        }
        const total = event.total ?? 1;
        // Tope de 99: el 100 llega cuando el servidor termina de guardarlo (evento Response)
        return { progress: Math.min(99, Math.round((event.loaded / total) * 100)) };
      }),
    );
  }
}
