import { Component, computed, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { FavoritesServices } from '../../services/favorites-services';
import { Session } from '../../services/session';
import { Toast } from '../../services/toast/toast';

@Component({
  selector: 'app-heart',
  templateUrl: './heart.html',
  styleUrl: './heart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Heart {
  readonly comicId = input.required<string>();
  readonly favoriteChange = output<boolean>();

  private readonly favorites = inject(FavoritesServices);
  private readonly session = inject(Session);
  private readonly toast = inject(Toast);
  readonly isFavorite = computed(() => this.favorites.isFavorite(this.comicId()));

  toggle(): void {
    if (!this.session.isLoggedIn()) {
      this.toast.show('Inicia sesión para guardar favoritos.', 'info');
      return;
    }
    this.favoriteChange.emit(this.favorites.toggle(this.comicId()));
  }
}
