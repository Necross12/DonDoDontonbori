import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Realtime } from './realtime/realtime';
import { Toast } from './toast/toast';

export interface NewChapterNotice {
  type: 'new_chapter';
  comicId: string;
  comicTitle: string;
  chapterNumber: number;
  chapterTitle: string;
}

/** Muestra en cualquier pantalla los avisos que el servidor dirige a este usuario. */
@Injectable({ providedIn: 'root' })
export class NotificationsServices {
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);

  constructor() {
    inject(Realtime)
      .on<NewChapterNotice>('notification:new')
      .pipe(takeUntilDestroyed())
      .subscribe((notice) => this.announce(notice));
  }

  private announce(notice: NewChapterNotice): void {
    // El detalle de ese cómic ya muestra su propio aviso al llegar el capítulo
    const path = this.router.url.split(/[?#]/)[0];
    if (path === `/comics/${notice.comicId}`) return;

    this.toast.show(`Nuevo capítulo de ${notice.comicTitle}: ${notice.chapterTitle}`, 'info');
  }
}
