import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';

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

@Injectable({ providedIn: 'root' })
export class Room {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly _viewerCount = signal<number | null>(null);
  private readonly _chapterAdded = signal<{ title: string } | null>(null);

  // null = sin dato / socket no activo; el template decide si lo muestra
  readonly viewerCount = this._viewerCount.asReadonly();
  readonly chapterAdded = this._chapterAdded.asReadonly();

  private socket?: Socket;
  private roomId: string | null = null;

  // Une al usuario a la sala del cómic. Si ya está en esa sala, no hace nada
  join(comicId: string): void {
    if (!isPlatformBrowser(this.platformId) || !comicId) return;

    const roomId = `comic:${comicId}`;
    if (this.roomId === roomId) return;

    this.leave();
    this.roomId = roomId;
    const socket = io(environment.realtimeUrl);
    this.socket = socket;

    socket.on('connect', () => socket.emit('comic:join', comicId));
    socket.on('disconnect', () => this._viewerCount.set(null));
    socket.on('comic:viewers', (payload: unknown) => {
      const count = parseViewerCount(payload);
      if (count !== null) this._viewerCount.set(count);
    });

    socket.on('comic:chapter-added', (payload: unknown) => {
      if (payload && typeof payload === 'object' && 'chapter' in payload) {
        const chapter = (payload as { chapter?: { title?: string } }).chapter;
        if (chapter?.title) this._chapterAdded.set({ title: chapter.title });
      }
    });
  }

  // Sale de la sala actual y limpia el contador
  leave(): void {
    if (this.socket && this.roomId) {
      this.socket.emit('comic:leave', this.roomId.replace('comic:', ''));
      this.socket.disconnect();
    }
    this._chapterAdded.set(null);
    this.socket = undefined;
    this.roomId = null;
    this._viewerCount.set(null);
  }
}
