import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { DataState } from '../../shared/components/data-state/data-state';
import { NotificationItem } from '../../shared/components/notification-item/notification-item';
import { NotificationsServices } from '../../shared/services/notifications-services';

@Component({
  selector: 'app-notifications',
  imports: [DataState, NotificationItem],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Notifications {
  protected readonly notifications = inject(NotificationsServices);
}
