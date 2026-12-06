import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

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

  /* 
  Antes este input no se usaba en el template (el ícono siempre se veía como "no leído",
   sin importar lo que llegara aquí); ahora sí se refleja.
   */
  readonly readState = input<'unread' | 'read'>('unread');
  /**
   * true solo donde el ícono vive fuera de un <a>/<button> (el lector y chapter-item, donde
   * el ojo va junto al enlace); dentro de notification-item va en false para no anidar
   * controles interactivos.
   * */
  readonly clickable = input<boolean>(false);
  readonly toggleRead = output<void>();

  protected readonly hasViewers = computed(() => {
    const value = this.count();
    return typeof value === 'number' && value > 0;
  });

  protected readonly visible = computed(() =>
    this.mode() === 'viewers' ? this.hasViewers() : true,
  );

  protected readonly isRead = computed(() => this.readState() === 'read');

  protected onReadStatusClick(event: Event): void {
    if (!this.clickable()) return;
    event.stopPropagation();
    event.preventDefault();
    this.toggleRead.emit();
  }

  /* 🐍⚠️ En el futuro hacer que si se presiona el botón se cambie de visto a no visto y al reves
   para que cada quien pueda tener su progreso ⚠️🐍
   -> hecho: ver ReadStatus (shared/services/read-status.ts). El toggle real vive donde el
   ícono es clicable: dentro del lector y en la lista de capítulos del detalle (chapter-item).
   */
}
