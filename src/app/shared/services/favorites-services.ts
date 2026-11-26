import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Session } from './session';
import { Toast } from './toast/toast';

@Injectable({ providedIn: 'root' })
export class FavoritesServices {
  private readonly http = inject(HttpClient);
  private readonly session = inject(Session);
  private readonly toast = inject(Toast);
  private readonly url = `${environment.authUrl}/favorites`;

  private readonly _ids = signal<readonly string[]>([]);
  readonly ids = this._ids.asReadonly();

  constructor() {
    // Ligado a la sesión: login -> carga los de la cuenta; logout -> los vacía.
    effect((onCleanup) => {
      const token = this.session.isLoggedIn() ? this.session.token() : '';
      untracked(() => {
        this._ids.set([]);
        if (!token) return;

        const load = this.load();
        onCleanup(() => load.unsubscribe());
      });
    });
  }

  private load(): Subscription {
    return this.http.get<{ comicId: string }[]>(this.url).subscribe({
      next: (favorites) => this.merge(favorites.map((f) => f.comicId)),
      error: () => this.toast.show('No se pudieron cargar tus favoritos.', 'error'),
    });
  }

  // se conserva lo que se haya marcado mientras cargaba
  private merge(saved: string[]): void {
    this._ids.update((current) => [...new Set([...saved, ...current])]);
  }

  isFavorite(id: string): boolean {
    return this._ids().includes(id);
  }

  add(id: string): void {
    if (this.isFavorite(id)) return;

    this.mark(id);
    this.http.post(this.urlFor(id), {}).subscribe({
      error: () => {
        this.unmark(id);
        this.toast.show('No se pudo guardar el favorito.', 'error');
      },
    });
  }

  remove(id: string): void {
    if (!this.isFavorite(id)) return;

    this.unmark(id);
    this.http.delete(this.urlFor(id)).subscribe({
      error: () => {
        this.mark(id);
        this.toast.show('No se pudo quitar el favorito.', 'error');
      },
    });
  }

  /** Devuelve el nuevo estado: true si quedó como favorito. */
  toggle(id: string): boolean {
    if (this.isFavorite(id)) {
      this.remove(id);
      return false;
    }
    this.add(id);
    return true;
  }

  private urlFor(id: string): string {
    return `${this.url}/${encodeURIComponent(id)}`;
  }

  private mark(id: string): void {
    this._ids.update((current) => [...current, id]);
  }

  private unmark(id: string): void {
    this._ids.update((current) => current.filter((item) => item !== id));
  }
}
