import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AppNotification,
  NotificationsServices,
  notificationMessage,
} from '../../services/notifications-services';

/** Un aviso: al pasar el cursor o enfocarlo se marca leído; al hacer clic abre el cómic. */
@Component({
  selector: 'app-notification-item',
  imports: [DatePipe, NgTemplateOutlet, RouterLink],
  templateUrl: './notification-item.html',
  styleUrl: './notification-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationItem {
  private readonly notifications = inject(NotificationsServices);

  readonly notification = input.required<AppNotification>();
  /** Versión pequeña, sin tarjeta, para el panel de la campanita. */
  readonly compact = input(false);
  /** Se eligió un aviso que lleva a un cómic. */
  readonly opened = output<void>();

  protected readonly message = computed(() => notificationMessage(this.notification()));
  protected readonly comicLink = computed(() => {
    const { type, payload } = this.notification();
    return type === 'new_chapter' && payload.comicId ? ['/comics', payload.comicId] : null;
  });

  protected read(): void {
    this.notifications.markAsRead(this.notification().id);
  }

  // En pantallas táctiles no hay cursor: el clic también marca como leída
  protected open(): void {
    this.read();
    this.opened.emit();
  }
}
