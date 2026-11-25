import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationsServices } from '../../services/notifications-services';
import { DataState } from '../data-state/data-state';
import { NotificationItem } from '../notification-item/notification-item';

/** Campanita del encabezado: abre las notificaciones más recientes. */
@Component({
  selector: 'app-notifications-bell',
  imports: [DataState, NotificationItem, RouterLink],
  templateUrl: './notifications-bell.html',
  styleUrl: './notifications-bell.scss',
  host: { '(document:keydown.escape)': 'close()' },
})
export class NotificationsBell {
  protected readonly notifications = inject(NotificationsServices);
  protected readonly isOpen = signal(false);
  protected readonly label = computed(() => {
    const unread = this.notifications.unreadCount();
    return unread ? `Notificaciones, ${unread} sin leer` : 'Notificaciones';
  });

  protected toggle(): void {
    this.isOpen.update((open) => !open);
  }

  protected close(): void {
    this.isOpen.set(false);
  }
}
