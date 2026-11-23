import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, concatMap, from, map, toArray } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface DownloadableFile {
  readonly url: string;
  readonly fileName: string;
}

/** Ver/descargar archivos ya subidos. Usa HttpClient: pasa por authInterceptor y errorInterceptor. */
@Injectable({ providedIn: 'root' })
export class FileService {
  private readonly http = inject(HttpClient);

  /** Si el backend manda rutas relativas ("/uploads/a.pdf") las completa con la URL de la API. */
  resolveUrl(url: string): string {
    if (/^(https?:|data:|blob:)/i.test(url)) return url;
    return `${environment.authUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  fetchBlob(url: string): Observable<Blob> {
    return this.http.get(this.resolveUrl(url), { responseType: 'blob' });
  }

  download(file: DownloadableFile): Observable<void> {
    return this.fetchBlob(file.url).pipe(map((blob) => this.save(blob, file.fileName)));
  }

  /** Descarga varios archivos uno tras otro (p. ej. las páginas de un capítulo en imágenes). */
  downloadAll(files: readonly DownloadableFile[]): Observable<void> {
    return from(files).pipe(
      concatMap((file) => this.download(file)),
      toArray(),
      map(() => undefined),
    );
  }

  open(url: string): void {
    window.open(this.resolveUrl(url), '_blank', 'noopener');
  }

  private save(blob: Blob, fileName: string): void {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }
}
