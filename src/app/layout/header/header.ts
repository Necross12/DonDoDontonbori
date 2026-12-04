import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { HasRole } from '../../shared/directives/has-role/has-role';
import { SearchServices } from '../../shared/services/search-services';
import { Session } from '../../shared/services/session';
import { Toast } from '../../shared/services/toast/toast';
import { Auth } from '../../shared/services/auth/auth';
import { ConnectionStatus } from '../../shared/components/connection-status/connection-status';
import { NotificationsBell } from '../../shared/components/notifications-bell/notifications-bell';

@Component({
  selector: 'app-header',
  imports: [
    FormsModule,
    RouterLink,
    RouterLinkActive,
    HasRole,
    ConnectionStatus,
    NotificationsBell,
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private readonly auth = inject(Auth);
  readonly appTitle = input<string>('DonDoDontonbori');
  protected readonly search = inject(SearchServices);
  protected readonly session = inject(Session);
  private readonly toast = inject(Toast);

  protected readonly menuOpen = signal(false);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    this.toast.show('Cerraste sesión.', 'info');
    this.closeMenu();
  }
}
