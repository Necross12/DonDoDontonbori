import { Injectable, inject } from '@angular/core';
import { Comic } from '../models/comic';
import { Session } from './session';

/** Solo el dueño del cómic o un admin administran sus archivos. */
@Injectable({ providedIn: 'root' })
export class Permissions {
  private readonly session = inject(Session);

  canManageComic(comic: Comic): boolean {
    const role = this.session.role();
    if (role === 'admin') return true;
    if (role !== 'publisher') return false;

    // Si el backend todavía no manda ownerId, el cliente no puede decidir:
    // se deja pasar y el servidor responde 403 (que ya muestra el errorInterceptor).
    return !comic.ownerId || comic.ownerId === this.session.user()?.id;
  }
}
