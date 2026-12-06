import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'dondo.leidos';

/**
 * Marca de "capítulo visto" por dispositivo/navegador (no hay backend para esto, así que cada
 * quien guarda su propio progreso en localStorage, como pedía el comentario original del
 * componente Viewers). Si en el futuro se vuelve por-cuenta, este servicio es el único lugar
 * que habría que cambiar por una llamada a la API.
 */
@Injectable({ providedIn: 'root' })
export class ReadStatus {
  private readonly _read = signal<ReadonlySet<string>>(this.load());

  isRead(comicId: string, chapterNumber: number): boolean {
    return this._read().has(this.key(comicId, chapterNumber));
  }

  markRead(comicId: string, chapterNumber: number): void {
    if (this.isRead(comicId, chapterNumber)) return;
    this.update((set) => set.add(this.key(comicId, chapterNumber)));
  }

  // Alterna y devuelve el nuevo estado (true = ahora está leído).
  toggle(comicId: string, chapterNumber: number): boolean {
    const key = this.key(comicId, chapterNumber);
    const nowRead = !this._read().has(key);
    this.update((set) => (nowRead ? set.add(key) : set.delete(key)));
    return nowRead;
  }

  private key(comicId: string, chapterNumber: number): string {
    return `${comicId}:${chapterNumber}`;
  }

  private update(mutate: (set: Set<string>) => void): void {
    const next = new Set(this._read());
    mutate(next);
    this._read.set(next);
    this.save(next);
  }

  private load(): Set<string> {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  }

  private save(set: Set<string>): void {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch {
      // Sin almacenamiento disponible: el estado de lectura solo vive en memoria esta sesión.
    }
  }

  private get storage(): Storage | null {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
      return null;
    }
  }
}
