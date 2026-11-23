import { Injectable, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Realtime } from './realtime/realtime';

// Extrae el conteo de un payload de socket; separado para poder probarlo sin mockear sockets
export function parseViewerCount(payload: unknown): number | null {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('count' in payload) ||
    typeof payload.count !== 'number'
  )
    return null;

  return Number.isInteger(payload.count) && payload.count >= 0 ? payload.count : null;
}

/** Sala de un cómic (presencia + aviso de capítulos nuevos). Usa la conexión única de Realtime. */
@Injectable({ providedIn: 'root' })
export class Room {
  private readonly realtime = inject(Realtime);

  private readonly currentComicId = signal<string | null>(null);
  private readonly _viewerCount = signal<number | null>(null);
  private readonly _chapterAdded = signal<{ title: string } | null>(null);

  readonly viewerCount = this._viewerCount.asReadonly();
  readonly chapterAdded = this._chapterAdded.asReadonly();

  constructor() {
    // Un solo listener por evento para toda la vida de la app (no se duplica al navegar).
    this.realtime
      .on('comic:viewers')
      .pipe(takeUntilDestroyed())
      .subscribe((payload) => {
        const count = parseViewerCount(payload);
        if (count !== null) this._viewerCount.set(count);
      });

    this.realtime
      .on<{ chapter?: { title?: string } }>('comic:chapter-added')
      .pipe(takeUntilDestroyed())
      .subscribe((payload) => {
        const title = payload?.chapter?.title;
        if (title) this._chapterAdded.set({ title });
      });

    // Entra a la sala cada vez que hay conexión (incluye reconexiones: el servidor pierde las salas).
    effect(() => {
      const id = this.currentComicId();
      if (this.realtime.status() === 'connected') {
        if (id) this.realtime.emit('comic:join', id);
      } else {
        this._viewerCount.set(null);
      }
    });
  }

  join(comicId: string): void {
    if (!comicId || this.currentComicId() === comicId) return;
    this.leave();
    this.currentComicId.set(comicId);
  }

  leave(): void {
    const id = this.currentComicId();
    if (id) this.realtime.emit('comic:leave', id);
    this.currentComicId.set(null);
    this._chapterAdded.set(null);
    this._viewerCount.set(null);
  }
}
