import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ViewersMode = 'viewers' | 'read-status';

@Component({
  selector: 'app-viewers',
  templateUrl: './viewers.html',
  styleUrl: './viewers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Viewers {
  readonly mode = input<ViewersMode>('viewers');
  readonly count = input<number | null>(null);
  readonly compact = input<boolean>(false);

  // 🐍⚠️Cambiar en el futuro para hacer lo de visto y no visto ⚠️🐍
  readonly readState = input<'unread' | 'read'>('unread');

  protected readonly hasViewers = computed(() => {
    const value = this.count();
    return typeof value === 'number' && value > 0;
  });

  protected readonly visible = computed(() =>
    this.mode() === 'viewers' ? this.hasViewers() : true,
  );

  // 🐍⚠️ En el futuro hacer que si se preciona el boton se cambie de visto a no visto y al reves para que cada quien pueda tener su progreso ⚠️🐍
}
