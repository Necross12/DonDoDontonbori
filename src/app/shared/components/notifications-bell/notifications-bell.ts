import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationsServices } from '../../services/notifications-services';
import { NotificationItem } from '../notification-item/notification-item';

/** Campanita del encabezado: abre las notificaciones más recientes. */
@Component({
  selector: 'app-notifications-bell',
  imports: [NotificationItem, RouterLink],
  templateUrl: './notifications-bell.html',
  styleUrl: './notifications-bell.scss',
  host: {
    '(document:keydown.escape)': 'closeAndRestoreFocus()',
    '(document:click)': 'closeIfOutside($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsBell {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly notifications = inject(NotificationsServices);
  protected readonly isOpen = signal(false);
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelHeading = viewChild<ElementRef<HTMLElement>>('panelHeading');
  protected readonly label = computed(() => {
    const unread = this.notifications.unreadCount();
    return unread ? `Notificaciones, ${unread} sin leer` : 'Notificaciones';
  });

  protected toggle(): void {
    this.isOpen.update((open) => !open);
    if (this.isOpen()) {
      queueMicrotask(() => this.panelHeading()?.nativeElement.focus());
    }
  }

  protected close(): void {
    this.isOpen.set(false);
  }

  protected closeAndRestoreFocus(): void {
    const wasOpen = this.isOpen();
    this.close();
    if (wasOpen) {
      this.trigger()?.nativeElement.focus();
    }
  }

  // Sin fondo que tape la página, un clic en cualquier otro lado cierra el panel
  protected closeIfOutside(event: Event): void {
    if (!this.element.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }
}
