import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Realtime } from './realtime/realtime';
import { Session } from './session';
import { Toast } from './toast/toast';

export interface AppNotification {
  id: string;
  type: 'new_chapter' | 'role_changed' | 'account_suspended';
  payload: {
    comicId?: string;
    comicTitle?: string;
    chapterNumber?: number;
    chapterTitle?: string;
    role?: string;
  };
  readAt: string | null;
  createdAt: string;
}

const ROLE_LABELS: Record<string, string> = {
  reader: 'Lector',
  publisher: 'Publicador',
  admin: 'Administrador',
};

const RECENT = 6;

export function notificationMessage({ type, payload }: AppNotification): string {
  switch (type) {
    case 'new_chapter':
      return `Nuevo capítulo de ${payload.comicTitle}: ${payload.chapterTitle}`;
    case 'role_changed':
      return `Tu rol cambió a ${ROLE_LABELS[payload.role ?? ''] ?? payload.role}.`;
    case 'account_suspended':
      return 'Tu cuenta fue suspendida.';
  }
}

/** Notificaciones de la cuenta: las guardadas en la API más las que llegan en vivo. */
@Injectable({ providedIn: 'root' })
export class NotificationsServices {
  private readonly http = inject(HttpClient);
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);
  private readonly url = `${environment.authUrl}/notifications`;

  private readonly _items = signal<readonly AppNotification[]>([]);
  readonly items = this._items.asReadonly();
  readonly recent = computed(() => this._items().slice(0, RECENT));
  readonly unreadCount = computed(() => this._items().filter((item) => !item.readAt).length);

  private readonly _status = signal<'loading' | 'error' | 'ready'>('ready');
  readonly status = this._status.asReadonly();

  private request?: Subscription;

  constructor() {
    // Ligado a la sesión: login -> carga las de la cuenta; logout -> las vacía.
    effect(() => {
      const token = this.session.isLoggedIn() ? this.session.token() : '';
      untracked(() => {
        this.request?.unsubscribe();
        this._items.set([]);
        this._status.set('ready');
        if (token) this.load();
      });
    });

    const realtime = inject(Realtime);
    realtime
      .on<AppNotification>('notification:new')
      .pipe(takeUntilDestroyed())
      .subscribe((notification) => {
        this.merge([notification]);
        this.announce(notification);
      });
    // Lo que se publicó mientras no había conexión solo está en la API
    realtime.reconnected$.pipe(takeUntilDestroyed()).subscribe(() => this.load());
  }

  load(): void {
    this.request?.unsubscribe();
    this._status.set('loading');
    this.request = this.http.get<AppNotification[]>(this.url).subscribe({
      next: (saved) => {
        this.merge(saved);
        this._status.set('ready');
      },
      error: () => this._status.set('error'),
    });
  }

  markAsRead(id: string): void {
    if (!this._items().some((item) => item.id === id && !item.readAt)) return;

    this.setReadAt([id], new Date().toISOString());
    this.http.patch(`${this.url}/${encodeURIComponent(id)}/read`, {}).subscribe({
      error: () => {
        this.setReadAt([id], null);
        this.toast.show('No se pudo marcar como leída.', 'error');
      },
    });
  }

  markAllAsRead(): void {
    const unread = this._items()
      .filter((item) => !item.readAt)
      .map((item) => item.id);
    if (unread.length === 0) return;

    this.setReadAt(unread, new Date().toISOString());
    this.http.patch(`${this.url}/read-all`, {}).subscribe({
      error: () => {
        this.setReadAt(unread, null);
        this.toast.show('No se pudieron marcar como leídas.', 'error');
      },
    });
  }

  private setReadAt(ids: string[], readAt: string | null): void {
    this._items.update((items) =>
      items.map((item) => (ids.includes(item.id) ? { ...item, readAt } : item)),
    );
  }

  // Une sin repetir y conserva lo que ya se haya marcado como leído aquí
  private merge(incoming: AppNotification[]): void {
    this._items.update((current) => {
      const byId = new Map(current.map((item) => [item.id, item]));
      for (const item of incoming) {
        byId.set(item.id, { ...item, readAt: item.readAt ?? byId.get(item.id)?.readAt ?? null });
      }
      return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  }

  private announce(notification: AppNotification): void {
    // El detalle de ese cómic ya muestra su propio aviso al llegar el capítulo
    const path = this.router.url.split(/[?#]/)[0];
    if (notification.type === 'new_chapter' && path === `/comics/${notification.payload.comicId}`) {
      return;
    }

    this.toast.show(notificationMessage(notification), 'info');
  }
}
